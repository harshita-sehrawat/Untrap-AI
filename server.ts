import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  initializeDatabase,
  saveAudit,
  getAllAudits,
  getAuditById,
  deleteAuditById,
  getAuditStats,
} from './src/server/db.js';
import {
  initializeAuthTables,
  registerUser,
  loginUser,
  getUserByToken,
  deleteSession,
  type User,
} from './src/server/auth.js';
import { analyzeLegalDocument } from './src/server/aiAuditor.js';
import { SAMPLE_POLICIES } from './src/server/samplePolicies.js';
import { scrapeLegalPolicy } from './src/server/scraper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Extend Express Request to optionally hold authenticated user
declare global {
  namespace Express {
    interface Request {
      user?: User | null;
      authToken?: string | null;
    }
  }
}

async function startServer() {
  // Initialize SQLite schemas
  initializeDatabase();
  initializeAuthTables();

  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Middleware to attach authenticated user if token present
  app.use((req, _res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : (req.headers['x-auth-token'] as string | undefined);

    if (token) {
      try {
        const user = getUserByToken(token);
        req.user = user;
        req.authToken = token;
      } catch (err) {
        req.user = null;
        req.authToken = null;
      }
    } else {
      req.user = null;
      req.authToken = null;
    }
    next();
  });

  // ==========================================
  // AUTHENTICATION API ROUTES
  // ==========================================

  // 1. User Registration
  app.post('/api/auth/register', (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Please provide name, email, and password.' });
      }

      const { user, token } = registerUser(name, email, password);
      res.status(201).json({
        success: true,
        user,
        token,
        message: 'Account registered successfully.',
      });
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Registration failed.' });
    }
  });

  // 2. User Login
  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Please enter your email and password.' });
      }

      const { user, token } = loginUser(email, password);
      res.json({
        success: true,
        user,
        token,
        message: 'Logged in successfully.',
      });
    } catch (err: any) {
      res.status(401).json({ error: err.message || 'Authentication failed.' });
    }
  });

  // 3. Current User Profile
  app.get('/api/auth/me', (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated. Please log in.' });
    }
    res.json({ user: req.user });
  });

  // 4. Logout
  app.post('/api/auth/logout', (req, res) => {
    if (req.authToken) {
      deleteSession(req.authToken);
    }
    res.json({ success: true, message: 'Logged out successfully.' });
  });

  // ==========================================
  // AUDIT & WEB SCRAPING API ROUTES
  // ==========================================

  // 5. Audit Policy (Pasted Text or Scraped Website URL)
  app.post('/api/audit', async (req, res) => {
    try {
      let { text, url, serviceName, documentType } = req.body;
      let sourceType: 'pasted_text' | 'scraped_url' = 'pasted_text';
      let scrapedSourceUrl: string | null = null;

      // Robust URL Scraping
      if (url && (!text || text.trim().length < 50)) {
        sourceType = 'scraped_url';
        try {
          const scrapeResult = await scrapeLegalPolicy(url);
          text = scrapeResult.text;
          scrapedSourceUrl = scrapeResult.sourceUrl;
          if (!serviceName) {
            serviceName = scrapeResult.serviceName;
          }
          if (!documentType || documentType === 'Terms of Service') {
            documentType = scrapeResult.documentType;
          }
        } catch (scrapeErr: any) {
          console.error('Scraping error:', scrapeErr);
          return res.status(400).json({
            error: scrapeErr.message || `Failed to extract legal text from ${url}. Please copy and paste the policy text directly into UnTrap AI.`,
          });
        }
      }

      if (!text || text.trim().length < 60) {
        return res.status(400).json({
          error: 'Please provide at least a few sentences or a section of the legal agreement (minimum 60 characters).',
        });
      }

      // Calculate word count & reading time
      const words = text.trim().split(/\s+/).filter(Boolean);
      const wordCount = words.length;
      const readingTimeMinutes = Math.max(0.5, Math.round((wordCount / 240) * 10) / 10);

      // Perform AI analysis
      const analysis = await analyzeLegalDocument(text, serviceName, scrapedSourceUrl || url);

      // Count severities
      let criticalCount = 0;
      let highCount = 0;
      let mediumCount = 0;
      let lowCount = 0;

      for (const flag of analysis.redFlags) {
        if (flag.severity === 'Critical') criticalCount++;
        else if (flag.severity === 'High') highCount++;
        else if (flag.severity === 'Medium') mediumCount++;
        else if (flag.severity === 'Low') lowCount++;
      }

      // Save to SQLite relational database associated with current authenticated user
      const savedAudit = saveAudit(
        {
          user_id: req.user ? req.user.id : null,
          service_name: analysis.serviceName || serviceName || 'Audited Agreement',
          document_type: documentType || analysis.documentType || 'Terms of Service',
          source_url: scrapedSourceUrl || url || null,
          source_type: sourceType,
          raw_text: text.slice(0, 50000), // retain excerpt for audit verification
          word_count: wordCount,
          reading_time_minutes: readingTimeMinutes,
          safety_score: analysis.safetyScore,
          letter_grade: analysis.letterGrade,
          summary: analysis.summary,
          verdict: analysis.verdict,
          positives_json: JSON.stringify(analysis.positives || []),
          critical_count: criticalCount,
          high_count: highCount,
          medium_count: mediumCount,
          low_count: lowCount,
          created_at: new Date().toISOString(),
        },
        analysis.redFlags,
        req.user ? req.user.id : null
      );

      res.json({
        success: true,
        audit: savedAudit,
      });
    } catch (err: any) {
      console.error('Audit processing error:', err);
      res.status(500).json({
        error: 'Failed to complete audit. ' + (err.message || 'Internal error'),
      });
    }
  });

  // 6. Get all audits (User-Scoped)
  app.get('/api/audits', (req, res) => {
    try {
      const userId = req.user ? req.user.id : null;
      const audits = getAllAudits(userId);
      res.json({ audits });
    } catch (err: any) {
      console.error('Error fetching audits:', err);
      res.status(500).json({ error: 'Failed to fetch audits' });
    }
  });

  // 7. Get single audit with red flags (User-Scoped Access Control)
  app.get('/api/audits/:id', (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return res.status(400).json({ error: 'Invalid audit ID' });

      const userId = req.user ? req.user.id : null;
      const audit = getAuditById(id, userId);
      if (!audit) {
        return res.status(404).json({ error: 'Audit record not found or you do not have permission to view it.' });
      }

      res.json({ audit });
    } catch (err: any) {
      console.error('Error fetching audit details:', err);
      res.status(500).json({ error: 'Failed to retrieve audit details' });
    }
  });

  // 8. Delete audit (User-Scoped Deletion Control)
  app.delete('/api/audits/:id', (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return res.status(400).json({ error: 'Invalid audit ID' });

      const userId = req.user ? req.user.id : null;
      const success = deleteAuditById(id, userId);
      if (!success) {
        return res.status(403).json({ error: 'Could not delete audit: Record not found or not owned by current user.' });
      }

      res.json({ success: true, message: 'Audit deleted successfully.' });
    } catch (err: any) {
      console.error('Error deleting audit:', err);
      res.status(500).json({ error: 'Failed to delete audit' });
    }
  });

  // 9. Compare two audits
  app.post('/api/compare', (req, res) => {
    try {
      const { auditId1, auditId2 } = req.body;
      const id1 = parseInt(auditId1, 10);
      const id2 = parseInt(auditId2, 10);

      if (isNaN(id1) || isNaN(id2)) {
        return res.status(400).json({ error: 'Two valid audit IDs required' });
      }

      const userId = req.user ? req.user.id : null;
      const audit1 = getAuditById(id1, userId);
      const audit2 = getAuditById(id2, userId);

      if (!audit1 || !audit2) {
        return res.status(404).json({ error: 'One or both audits could not be found or access is restricted' });
      }

      // Collect all distinct categories
      const categoriesSet = new Set<string>();
      audit1.red_flags?.forEach(f => categoriesSet.add(f.category));
      audit2.red_flags?.forEach(f => categoriesSet.add(f.category));

      const categoryComparison = Array.from(categoriesSet).map(cat => {
        const flags1 = audit1.red_flags?.filter(f => f.category === cat) || [];
        const flags2 = audit2.red_flags?.filter(f => f.category === cat) || [];
        return {
          category: cat,
          audit1Count: flags1.length,
          audit1Flags: flags1,
          audit2Count: flags2.length,
          audit2Flags: flags2,
        };
      });

      const scoreDiff = audit1.safety_score - audit2.safety_score;
      let saferChoice = 'Tie / Equivalent';
      if (scoreDiff > 3) saferChoice = audit1.service_name;
      else if (scoreDiff < -3) saferChoice = audit2.service_name;

      res.json({
        audit1,
        audit2,
        scoreDiff,
        saferChoice,
        categoryComparison,
      });
    } catch (err: any) {
      console.error('Comparison error:', err);
      res.status(500).json({ error: 'Failed to compare audits' });
    }
  });

  // 10. Sample policies
  app.get('/api/samples', (_req, res) => {
    res.json({ samples: SAMPLE_POLICIES });
  });

  // 11. Aggregate statistics (User-Scoped)
  app.get('/api/stats', (req, res) => {
    try {
      const userId = req.user ? req.user.id : null;
      const stats = getAuditStats(userId);
      res.json({ stats });
    } catch (err: any) {
      console.error('Stats error:', err);
      res.status(500).json({ error: 'Failed to retrieve stats' });
    }
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UnTrap AI server active on port ${PORT}`);
  });
}

startServer();

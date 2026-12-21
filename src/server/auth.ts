import crypto from 'node:crypto';
import { db } from './db.js';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

// Initialize Auth Tables
export function initializeAuthTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  `);

  // Ensure user_id column exists on audits table
  try {
    const tableInfoStmt = db.prepare('PRAGMA table_info(audits)');
    const columns = tableInfoStmt.all() as any[];
    const hasUserId = columns.some((col: any) => col.name === 'user_id');
    if (!hasUserId) {
      db.exec('ALTER TABLE audits ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;');
      db.exec('CREATE INDEX IF NOT EXISTS idx_audits_user_id ON audits(user_id);');
    }
  } catch (err) {
    console.error('Migration error checking user_id on audits:', err);
  }

  // Seed default demonstration user if none exists
  seedDefaultUser();
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function seedDefaultUser() {
  const stmt = db.prepare('SELECT COUNT(*) as count FROM users');
  const result = stmt.get() as { count: number };
  if (result.count === 0) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword('Password123!', salt);
    const now = new Date().toISOString();

    const insertStmt = db.prepare(`
      INSERT INTO users (name, email, password_hash, salt, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    const info = insertStmt.run('Demo Researcher', 'researcher@untrap.ai', hash, salt, now);
    const demoUserId = Number(info.lastInsertRowid);

    // Associate existing seed audits with this demo user
    db.prepare('UPDATE audits SET user_id = ? WHERE user_id IS NULL').run(demoUserId);
  }
}

export function registerUser(name: string, email: string, password: string): { user: User; token: string } {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();

  if (!cleanName || cleanName.length < 2) {
    throw new Error('Name must be at least 2 characters long.');
  }

  if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
    throw new Error('Please enter a valid email address.');
  }

  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  // Check if email already exists
  const checkStmt = db.prepare('SELECT id FROM users WHERE email = ?');
  const existing = checkStmt.get(cleanEmail);
  if (existing) {
    throw new Error('An account with this email address already exists. Please log in.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const now = new Date().toISOString();

  const insertStmt = db.prepare(`
    INSERT INTO users (name, email, password_hash, salt, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  const info = insertStmt.run(cleanName, cleanEmail, passwordHash, salt, now);
  const userId = Number(info.lastInsertRowid);

  const user: User = {
    id: userId,
    name: cleanName,
    email: cleanEmail,
    created_at: now,
  };

  const token = createSession(userId);
  return { user, token };
}

export function loginUser(email: string, password: string): { user: User; token: string } {
  const cleanEmail = email.trim().toLowerCase();
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  const userRow = stmt.get(cleanEmail) as any;

  if (!userRow) {
    throw new Error('Invalid email or password. Please try again.');
  }

  const computedHash = hashPassword(password, userRow.salt);
  const storedHash = userRow.password_hash;

  // Constant-time comparison to prevent timing attacks
  const hashBuffer = Buffer.from(computedHash, 'hex');
  const storedBuffer = Buffer.from(storedHash, 'hex');

  if (hashBuffer.length !== storedBuffer.length || !crypto.timingSafeEqual(hashBuffer, storedBuffer)) {
    throw new Error('Invalid email or password. Please try again.');
  }

  const user: User = {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    created_at: userRow.created_at,
  };

  const token = createSession(user.id);
  return { user, token };
}

export function createSession(userId: number): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

  const stmt = db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)');
  stmt.run(token, userId, expiresAt);
  return token;
}

export function getUserByToken(token: string): User | null {
  if (!token) return null;

  const stmt = db.prepare(`
    SELECT u.id, u.name, u.email, u.created_at, s.expires_at
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.token = ?
  `);
  const row = stmt.get(token) as any;
  if (!row) return null;

  // Check expiration
  if (new Date(row.expires_at).getTime() < Date.now()) {
    deleteSession(token);
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    created_at: row.created_at,
  };
}

export function deleteSession(token: string): void {
  const stmt = db.prepare('DELETE FROM sessions WHERE token = ?');
  stmt.run(token);
}

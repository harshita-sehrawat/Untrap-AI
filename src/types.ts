export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';
export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'F';

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface RedFlag {
  id?: number;
  audit_id?: number;
  title: string;
  category: string;
  severity: Severity;
  verbatim_quote: string;
  plain_english_summary: string;
  consumer_impact: string;
  suggested_counteraction: string;
  section_reference?: string;
}

export interface Audit {
  id: number;
  user_id?: number | null;
  service_name: string;
  document_type: string;
  source_url?: string | null;
  source_type: 'pasted_text' | 'scraped_url';
  raw_text: string;
  word_count: number;
  reading_time_minutes: number;
  safety_score: number;
  letter_grade: LetterGrade;
  summary: string;
  verdict: string;
  positives: string[];
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  created_at: string;
  red_flags?: RedFlag[];
}

export interface SamplePolicy {
  id: string;
  serviceName: string;
  documentType: string;
  tagline: string;
  expectedGrade: LetterGrade;
  text: string;
}

export interface AuditStats {
  totalAudits: number;
  averageSafetyScore: number;
  gradeDistribution: { letter_grade: string; count: number }[];
  topRiskCategories: { category: string; count: number }[];
  severityDistribution: { severity: string; count: number }[];
}

export interface ComparisonResult {
  audit1: Audit;
  audit2: Audit;
  scoreDiff: number;
  saferChoice: string;
  categoryComparison: {
    category: string;
    audit1Count: number;
    audit1Flags: RedFlag[];
    audit2Count: number;
    audit2Flags: RedFlag[];
  }[];
}

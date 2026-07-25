export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'ciso' | 'manager' | 'employee';
  department: string;
  organization_id: string;
  created_at: string;
  completed_labs?: number;
  total_labs?: number;
  average_score?: number;
  weak_areas?: string[];
  lab_history?: LabResult[];
}

export interface LabResult {
  lab_id: string;
  lab_title: string;
  category: string;
  difficulty: string;
  score: number;
  completed: boolean;
  attempts: number;
  completion_time: number;
}

export interface Lab {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  description: string;
  created_at: string;
}

export interface MitreTactic {
  id: string;
  name: string;
  shortname: string;
  coverage_pct: number;
  technique_count: number;
  covered_count: number;
}

export interface MitreTechnique {
  technique_id: string;
  technique_name: string;
  tactic: string;
  covered: boolean;
}

export interface NistFunction {
  function: string;
  score: number;
  categories: { id: string; name: string; score: number }[];
}

export interface DashboardData {
  overall_score: number;
  risk_level: string;
  total_users: number;
  total_labs: number;
  attack_coverage_pct: number;
  nist_maturity: number;
  top_risks: { area: string; coverage: number; gap: number }[];
  recommendations: { risk_area: string; recommended_lab: string; priority: string }[];
  departments: { department: string; average_score: number; completion_rate: number; user_count: number }[];
}

export interface PostureData {
  overall_score: number;
  risk_level: string;
  attack_coverage: { overall: number; by_tactic: Record<string, number>; covered_techniques: number; total_techniques: number };
  nist_scores: Record<string, number>;
  lab_completion: number;
  score_average: number;
  departments: { department: string; average_score: number; completion_rate: number; user_count: number }[];
}

export interface HistoryEntry {
  date: string;
  score: number;
  attack_coverage: Record<string, number>;
  nist_scores: Record<string, number>;
}

export interface Recommendation {
  id: string;
  risk_area: string;
  recommended_lab: string;
  priority: string;
  reason: string;
}

export interface NistData {
  functions: NistFunction[];
  overall: number;
}

export interface MitreData {
  tactics: MitreTactic[];
}

export interface ExportData {
  schema_version: string;
  export_date: string;
  organization: { id: string; name: string; industry: string };
  overall_posture: { score: number; risk_level: string; lab_completion_pct: number; average_score: number };
  attack_coverage: { overall_pct: number; covered_techniques: number; total_techniques: number; by_tactic: Record<string, number> };
  nist_csf_scores: Record<string, number>;
  coverage_gaps: { tactic: string; tactic_id: string; coverage_pct: number; gap_pct: number }[];
  department_scores: { department: string; average_score: number; completion_rate: number; user_count: number }[];
  historical_trend: { date: string; score: number }[];
  recommended_learning_paths: { risk_area: string; recommended_lab: string; priority: string; reason: string }[];
}

export type Role = 'admin' | 'ciso' | 'manager' | 'employee';

export interface UserDetail {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  organization_id: string;
  created_at: string;
  completed_labs: number;
  total_labs: number;
  average_score: number;
  weak_areas: string[];
  lab_history: LabResult[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  employee_role: string;
  experience: string;
  skill_level: number;
  organization_id: string;
  joining_date: string;
  created_at: string;
}

export interface UserDetail extends User {
  completed_labs: number;
  total_labs: number;
  average_score: number;
  completion_rate: number;
  risk_level: string;
  weak_areas: Array<{ category: string; score: number; attempts: number }>;
  strengths: Array<{ category: string; score: number; attempts: number }>;
  lab_history: Array<{
    lab_id: string;
    lab_title: string;
    category: string;
    difficulty: string;
    score: number;
    completed: boolean;
    attempts: number;
    completion_time: number;
  }>;
  skill_radar: Array<{ subject: string; value: number }>;
  learning_path: Array<{
    lab_id: string;
    title: string;
    category: string;
    difficulty: string;
    reason: string;
  }>;
}

export interface Lab {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  description: string;
  estimated_time: number;
  created_at: string;
}

export interface Department {
  id: string;
  department_name: string;
  manager: string;
  organization_id: string;
  average_score: number;
  completion_rate: number;
  employee_count: number;
}

export interface DepartmentDetail extends Department {
  employees: User[];
}

export interface MitreTactic {
  id: string;
  name: string;
  shortname: string;
  coverage_pct: number;
  technique_count: number;
  covered_count: number;
  weak_techniques: Array<{ id: string; name: string }>;
  affected_employees: number;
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
  categories: Array<{ id: string; name: string; score: number }>;
}

export interface PostureData {
  overall_score: number;
  risk_level: string;
  attack_coverage: Record<string, any>;
  nist_scores: Record<string, number>;
  lab_completion: number;
  score_average: number;
  departments: Array<{
    department: string;
    average_score: number;
    completion_rate: number;
    user_count: number;
  }>;
}

export interface DashboardData {
  overall_score: number;
  risk_level: string;
  total_users: number;
  total_labs: number;
  labs_completed: number;
  attack_coverage_pct: number;
  nist_maturity: number;
  critical_gaps: number;
  top_risks: Array<{ area: string; coverage: number; gap: number }>;
  recommendations: Array<{
    risk_area: string;
    recommended_lab: string;
    priority: string;
  }>;
  departments: Array<{
    department: string;
    average_score: number;
    completion_rate: number;
    user_count: number;
  }>;
  recent_alerts: Array<{
    id: string;
    type: string;
    severity: string;
    title: string;
    message: string;
    timestamp: string;
    category: string;
  }>;
  executive_summary: {
    current_posture: number;
    risk_level: string;
    highest_risk_department: string;
    most_improved_department: string;
    top_risk_area: string;
    recommended_action: string;
    estimated_improvement: number;
  };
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

export interface ForecastData {
  forecasts: Array<{
    month_offset: number;
    predicted_score: number;
    confidence: number;
  }>;
  current_score: number;
  trend: string;
  confidence: number;
  slope: number;
  historical_dates: string[];
  historical_scores: number[];
}

export interface Alert {
  id: string;
  type: string;
  severity: string;
  title: string;
  message: string;
  timestamp: string;
  category: string;
}

export interface AISummary {
  organization_score: number;
  risk_level: string;
  total_employees: number;
  total_labs: number;
  labs_completed: number;
  top_risks: Array<{
    area: string;
    coverage: number;
    gap: number;
    affected_employees: number;
    recommended_labs: string[];
  }>;
  weak_departments: Array<{ name: string; score: number; completion: number }>;
  strong_departments: Array<{ name: string; score: number; completion: number }>;
  weak_techniques: Array<{ name: string; coverage: number; gap: number }>;
  recommendations: Array<{
    priority: string;
    area: string;
    action: string;
    impact: string;
  }>;
  training_priority: string;
  estimated_improvement: number;
  business_summary: string;
}

export interface TrainingPlan {
  id: string;
  tactic: string;
  tactic_id: string;
  current_coverage: number;
  gap: number;
  priority: string;
  recommended_labs: Array<{
    id: string;
    title: string;
    difficulty: string;
    estimated_time: number;
  }>;
  affected_employees: Array<{ id: string; name: string; department: string }>;
  affected_count: number;
  estimated_completion_time: string;
  expected_improvement: string;
  business_impact: string;
}

export interface CoverageGap {
  tactic: string;
  tactic_id: string;
  shortname: string;
  coverage: number;
  total_techniques: number;
  covered_techniques: number;
  missing_techniques: Array<{ id: string; name: string }>;
  mapped_labs: Array<{ id: string; title: string; difficulty: string }>;
  employees_covered: number;
  total_employees: number;
  employee_coverage_pct: number;
  departments_covered: number;
  total_departments: number;
  risk_level: string;
  mitigation_suggestions: string[];
}

export interface ExportData {
  schema_version: string;
  export_date: string;
  organization: { id: string; name: string; industry: string; size: string };
  overall_posture: { score: number; risk_level: string; lab_completion_pct: number; average_score: number };
  attack_coverage: { overall_pct: number; covered_techniques: number; total_techniques: number; by_tactic: Record<string, number> };
  nist_csf_scores: Record<string, number>;
  coverage_gaps: Array<{ tactic: string; tactic_id: string; coverage_pct: number; gap_pct: number }>;
  department_scores: Array<{ department: string; average_score: number; completion_rate: number; user_count: number }>;
  historical_trend: Array<{ date: string; score: number }>;
  recommended_learning_paths: Array<{ risk_area: string; recommended_lab: string; priority: string; reason: string }>;
}

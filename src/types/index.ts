export type UserRole = "CITIZEN" | "OFFICIAL" | "ADMIN";

export type IssueStatus =
  | "REPORTED"
  | "AI_ANALYZED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "RESOLVED"
  | "REJECTED";

export type SeverityLevel = "Low" | "Medium" | "High" | "Critical";

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  department_id?: number | null;
  department_name?: string | null;
  created_at: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string;
}

export interface Issue {
  id: number;
  title: string;
  description: string;
  category: string;
  severity: SeverityLevel;
  priority_score: number;
  status: IssueStatus;
  department_id?: number | null;
  department_name?: string;
  reporter_id: number;
  reporter_name?: string;
  assigned_official_id?: number | null;
  assigned_official_name?: string | null;
  latitude: number;
  longitude: number;
  address?: string;
  summary?: string;
  reasoning?: string;
  safety_risk: boolean;
  duplicate_likelihood: number;
  estimated_response_time?: string;
  visual_findings?: string;
  images: string[];
  image_count?: number;
  history?: StatusHistory[];
  comments?: Comment[];
  created_at: string;
  updated_at: string;
}

export interface StatusHistory {
  previous_status?: string | null;
  new_status: string;
  notes?: string;
  created_at: string;
}

export interface Comment {
  id: number;
  user_id: number;
  user_name: string;
  user_role: string;
  content: string;
  is_internal: boolean;
  created_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  issue_id?: number | null;
  is_read: boolean;
  created_at: string;
}

export interface AnalyticsOverview {
  total_issues: number;
  resolved_issues: number;
  in_progress_issues: number;
  open_issues: number;
  critical_issues: number;
  high_priority_issues: number;
  average_resolution_time: string;
  resolution_rate: number;
}

export interface CategoryStat {
  category: string;
  count: number;
}

export interface DepartmentStat {
  department: string;
  count: number;
}

export interface TrendStat {
  date: string;
  reported: number;
  resolved: number;
}

export interface Hotspot {
  cluster_id: string;
  latitude: number;
  longitude: number;
  issue_count: number;
  primary_category: string;
  radius_meters: number;
  description: string;
}

export type Segment = "B2G" | "B2B";
export type VisitStatus = "NOT_VISITED" | "VISITED";

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  role: "SALES" | "SUPERVISOR";
}

export interface EntityItem {
  id: string;
  name: string;
  type: string;
  segment: Segment;
  region: string;
}

export interface ActivityItem {
  id: string;
  entityId: string;
  entityName: string;
  entityType: string;
  region: string;
  segment: Segment;
  salesName: string;
  visitDate: string;
  status: VisitStatus;
  notes?: string;
}

export interface ActivitySummary {
  total: number;
  visited: number;
  notVisited: number;
}

export interface ActivityFilters {
  search: string;
  segment: "" | Segment;
  status: "" | VisitStatus;
  from: string;
  to: string;
}

export interface CreateActivityInput {
  entityId: string;
  segment: Segment;
  visitDate: string;
  salesName: string;
  notes?: string;
}

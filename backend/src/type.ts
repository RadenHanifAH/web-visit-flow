export type Segment = 'B2G' | 'B2B';
export type VisitStatus = 'NOT_VISITED' | 'VISITED';

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  name: string;
  role: 'SALES' | 'SUPERVISOR';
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
  visitDate: string; // YYYY-MM-DD
  status: VisitStatus;
  notes?: string;
}

export interface CreateActivityPayload {
  entityId: string;
  segment: Segment;
  visitDate: string;
  salesName: string;
  notes?: string;
}

export interface UpdateActivityPayload {
  status: VisitStatus;
  salesName?: string;
  notes?: string;
}
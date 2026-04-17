// src/types/index.ts

// --- Types de base ---
export interface Department {
  id: string;
  name: string;
  description?: string;
  created_at?: string;
}

// --- Types Collaboratifs (Nouveau) ---
export type InteractionType = 'REPORT' | 'TASK' | 'MAIL' | 'MEETING' | 'SUGGESTION';
export type CollaborationStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'URGENT';
export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface CollaborationItem {
  id: string;
  type: InteractionType;
  department: 'OPERATIONS' | 'TECH' | 'MARKETING' | 'FINANCE';
  author: string;
  title: string;
  content: string;
  status: CollaborationStatus;
  priority: PriorityLevel;
  created_at: string;
}

// --- Rapports Administratifs ---
export interface AdministrationReport {
  id?: string;
  department_id: string;
  title: string;
  content: {
    notes: string;
    [key: string]: any;
  };
  performance_score: number;
  status?: 'pending' | 'reviewed' | 'archived';
  created_at?: string;
  departments?: {
    name: string;
  };
}

// --- Structure des Réponses API ---
export interface ApiResponse<T> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
}
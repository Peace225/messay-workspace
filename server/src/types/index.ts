// src/types/index.ts

/**
 * STRUCTURES DE BASE
 */
export interface ApiResponse<T> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
  error?: any;
}

export interface Department {
  id?: string;
  name: string;
  description?: string;
  created_at?: string;
}

/**
 * LOGIQUE COLLABORATIVE (Le "Hub" Messay)
 */
export type InteractionType = 'REPORT' | 'TASK' | 'MAIL' | 'MEETING' | 'SUGGESTION' | 'MISSION';
export type CollaborationStatus = 'pending' | 'in_progress' | 'completed' | 'archived' | 'urgent';
export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface CollaborationItem {
  id?: string;
  type: InteractionType;
  department_id: string; // Lien avec la table Department
  author_id: string;     // L'ID de l'utilisateur (Kevin, Moussa, etc.)
  title: string;
  content: string | Record<string, any>;
  status: CollaborationStatus;
  priority: PriorityLevel;
  due_date?: string;     // Pour les Tâches et Missions
  created_at?: string;
  metadata?: {           // Pour les détails spécifiques (ex: lien Zoom pour une réunion)
    meeting_link?: string;
    attachment_url?: string;
    assigned_to?: string;
  };
}

/**
 * RAPPORTS ADMINISTRATIFS (Audit & Performance)
 */
export interface AdministrationReport {
  id?: string;
  department_id: string;
  author_id?: string;
  title: string;
  content: Record<string, any>;
  performance_score?: number; // Score généré par tes simulations
  status?: 'pending' | 'reviewed' | 'archived';
  created_at?: string;
  // Optionnel : Pour faciliter l'affichage Front-end
  author_name?: string;
  department_name?: string;
}
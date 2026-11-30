// ──────────────────────────────────────────────
// Talent Pipeline Tracker — Tipos de la API
// Basado en OpenAPI: https://playground.4geeks.com/tracker/api/v1/openapi.json
// ──────────────────────────────────────────────

// ─── Status y Stage como union types ───

export const RECORD_STATUSES = [
  "received",
  "in_progress",
  "selected",
  "discarded",
] as const;

export type RecordStatus = (typeof RECORD_STATUSES)[number];

export const RECORD_STAGES = [
  "pending",
  "review",
  "personal_interview",
  "technical_interview",
  "offer_presented",
] as const;

export type RecordStage = (typeof RECORD_STAGES)[number];

// ─── Schemas de la API ───

/** Payload para crear o reemplazar una candidatura */
export interface RecordCreate {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url?: string | null;
  cv_url?: string | null;
  experience_years: number;
}

/** Respuesta completa de una candidatura */
export interface RecordOut {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url: string | null;
  cv_url: string | null;
  status: RecordStatus;
  stage: RecordStage;
  experience_years: number;
  notes_count: number;
  applied_at: string;
  updated_at: string;
}

/** Payload para actualizar parcialmente status/stage */
export interface RecordPatch {
  status?: string | null;
  stage?: string | null;
}

/** Payload para crear una nota */
export interface NoteCreate {
  content: string;
}

/** Nota devuelta por la API */
export interface NoteOut {
  id: string;
  content: string;
  created_at: string;
}

// ─── Parámetros de listado ───

export interface RecordsQueryParams {
  status?: RecordStatus;
  stage?: RecordStage;
  search?: string;
  page?: number;
  limit?: number;
}

// ─── Paginación ───

export interface PaginatedRecords {
  items: RecordOut[];
  total: number;
  page: number;
  limit: number;
}

// ─── Errores ───

export interface ApiError {
  status: number;
  message: string;
  detail?: unknown;
}
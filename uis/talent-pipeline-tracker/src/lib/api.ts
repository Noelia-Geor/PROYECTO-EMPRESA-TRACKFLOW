// ──────────────────────────────────────────────
// Talent Pipeline Tracker — Cliente API
// Endpoint base: https://playground.4geeks.com/tracker/api/v1
// ──────────────────────────────────────────────

import type {
  RecordCreate,
  RecordOut,
  RecordPatch,
  RecordsQueryParams,
  NoteCreate,
  NoteOut,
  ApiError,
} from "@/types";

function getBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error("NEXT_PUBLIC_API_URL no está definida");
  return url.replace(/\/+$/, "");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${getBaseUrl()}${path}`;

  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    let detail: unknown;
    try {
      detail = await res.json();
    } catch {
      // sin cuerpo JSON
    }
    const error: ApiError = {
      status: res.status,
      message: res.statusText || `HTTP ${res.status}`,
      detail,
    };
    throw error;
  }

  // 204 No Content (DELETE)
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}

// ─── Records ──────────────────────────────

export async function getRecords(
  params: RecordsQueryParams = {}
): Promise<RecordOut[]> {
  const qs = new URLSearchParams();
  if (params.status) qs.set("status", params.status);
  if (params.stage) qs.set("stage", params.stage);
  if (params.search) qs.set("search", params.search);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));

  const query = qs.toString();
  const path = `/records${query ? `?${query}` : ""}`;
  return request<RecordOut[]>(path);
}

export async function getRecordById(id: string): Promise<RecordOut> {
  return request<RecordOut>(`/records/${encodeURIComponent(id)}`);
}

export async function createRecord(
  data: RecordCreate
): Promise<RecordOut> {
  return request<RecordOut>("/records", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function replaceRecord(
  id: string,
  data: RecordCreate
): Promise<RecordOut> {
  return request<RecordOut>(`/records/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function patchRecord(
  id: string,
  data: RecordPatch
): Promise<RecordOut> {
  return request<RecordOut>(`/records/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteRecord(id: string): Promise<void> {
  return request<void>(`/records/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// ─── Notes ──────────────────────────────

export async function getNotes(recordId: string): Promise<NoteOut[]> {
  return request<NoteOut[]>(
    `/records/${encodeURIComponent(recordId)}/notes`
  );
}

export async function addNote(
  recordId: string,
  data: NoteCreate
): Promise<NoteOut> {
  return request<NoteOut>(
    `/records/${encodeURIComponent(recordId)}/notes`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export async function deleteNote(
  recordId: string,
  noteId: string
): Promise<void> {
  return request<void>(
    `/records/${encodeURIComponent(recordId)}/notes/${encodeURIComponent(noteId)}`,
    { method: "DELETE" }
  );
}
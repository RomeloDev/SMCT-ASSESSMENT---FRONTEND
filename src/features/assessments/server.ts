import "server-only";

import { fetchStaff } from "@/features/auth/server";
import { notFound } from "next/navigation";
import { assessmentPath, isAssessmentDraft, isDraftSummary, type DraftSummary } from "./draft";

export async function listDrafts(): Promise<DraftSummary[] | null> {
  const response = await fetchStaff(assessmentPath);
  if (!response?.ok) return null;

  const result = await response.json().catch(() => null);
  return Array.isArray(result?.data) && result.data.every(isDraftSummary) ? result.data : null;
}

export async function readDraft(id: string) {
  if (!/^\d+$/.test(id)) notFound();

  const response = await fetchStaff(`${assessmentPath}/${id}`);
  if (response?.status === 404) notFound();
  if (!response?.ok) return null;

  const result = await response.json().catch(() => null);
  return isAssessmentDraft(result?.data) ? result.data : null;
}

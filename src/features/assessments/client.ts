import { staffCsrfToken } from "@/features/auth/client";
import { assessmentPath, isAssessmentDraft } from "./draft";

export type DraftInput = {
  title: string;
  instructions: string;
  version: number;
  sections: { id?: number; title: string; instructions: string }[];
};

async function writeDraft(input: { title: string } | DraftInput, id?: number) {
  const response = await fetch(id === undefined ? assessmentPath : `${assessmentPath}/${id}`, {
    method: id === undefined ? "POST" : "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": await staffCsrfToken(),
    },
    body: JSON.stringify(input),
  });
  const result = await response.json().catch(() => null);

  return {
    draft: response.ok && isAssessmentDraft(result?.data) ? result.data : null,
    status: response.status,
    errors: (response.status === 422 ? result?.errors ?? {} : {}) as Record<string, string[]>,
  };
}

export const createDraft = (title: string) => writeDraft({ title });
export const saveDraft = (id: number, input: DraftInput) => writeDraft(input, id);

export const assessmentPath = "/api/v1/staff/assessments";

export type DraftSection = {
  id: number;
  title: string;
  instructions: string | null;
  position: number;
};

export type DraftSummary = {
  id: number;
  title: string;
  instructions: string | null;
  status: "draft";
  version: number;
};

export type AssessmentDraft = DraftSummary & { sections: DraftSection[] };

export function isDraftSummary(value: unknown): value is DraftSummary {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "number" &&
    "title" in value && typeof value.title === "string" &&
    "instructions" in value && (typeof value.instructions === "string" || value.instructions === null) &&
    "status" in value && value.status === "draft" &&
    "version" in value && typeof value.version === "number";
}

export function isAssessmentDraft(value: unknown): value is AssessmentDraft {
  return isDraftSummary(value) && "sections" in value && Array.isArray(value.sections) &&
    value.sections.every((section) =>
      typeof section === "object" && section !== null &&
      typeof section.id === "number" && typeof section.title === "string" &&
      (typeof section.instructions === "string" || section.instructions === null) &&
      typeof section.position === "number",
    );
}

import type { Metadata } from "next";
import DraftEditor from "@/features/assessments/draft-editor";
import { readDraft } from "@/features/assessments/server";
import { getStaffSession } from "@/features/auth/server";
import StaffShell from "../../_components/staff-shell";

export const metadata: Metadata = { title: "Edit draft" };

export default async function AssessmentPage({ params }: PageProps<"/assessments/[id]">) {
  const staff = await getStaffSession();

  if (!staff) {
    return (
      <main className="workspace">
        <h1>Staff session unavailable</h1>
        <p>Refresh the page to try again.</p>
      </main>
    );
  }

  const { id } = await params;
  const draft = await readDraft(id);

  return (
    <StaffShell name={staff.name}>
      <h1>Edit draft</h1>
      {draft ? <DraftEditor draft={draft} /> : <p>Could not load this draft. Refresh the page to try again.</p>}
    </StaffShell>
  );
}

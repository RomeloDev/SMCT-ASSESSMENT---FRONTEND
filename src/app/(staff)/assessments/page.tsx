import type { Metadata } from "next";
import Link from "next/link";
import CreateDraftForm from "@/features/assessments/create-draft-form";
import { listDrafts } from "@/features/assessments/server";
import { getStaffSession } from "@/features/auth/server";
import StaffShell from "../_components/staff-shell";

export const metadata: Metadata = { title: "Assessments" };

export default async function AssessmentsPage() {
  const staff = await getStaffSession();

  if (!staff) {
    return (
      <main className="workspace">
        <h1>Staff session unavailable</h1>
        <p>Refresh the page to try again.</p>
      </main>
    );
  }

  const drafts = await listDrafts();

  return (
    <StaffShell name={staff.name}>
      <h1>Assessments</h1>
      {drafts === null ? (
        <p>Could not load assessments. Refresh the page to try again.</p>
      ) : (
        <div className="draft-stack">
          <CreateDraftForm />
          {drafts.length === 0 ? (
            <section className="empty-state" aria-label="Assessment list">
              <p>No assessments yet.</p>
            </section>
          ) : (
            <ul className="draft-card draft-list" aria-label="Draft assessments">
              {drafts.map((draft) => (
                <li key={draft.id}><Link href={`/assessments/${draft.id}`}>{draft.title}</Link></li>
              ))}
            </ul>
          )}
        </div>
      )}
    </StaffShell>
  );
}

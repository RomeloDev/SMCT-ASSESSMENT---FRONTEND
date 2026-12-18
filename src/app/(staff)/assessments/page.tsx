import type { Metadata } from "next";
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

  return (
    <StaffShell name={staff.name}>
      <h1>Assessments</h1>
      <section className="empty-state" aria-label="Assessment list">
        <p>No assessments yet.</p>
      </section>
    </StaffShell>
  );
}

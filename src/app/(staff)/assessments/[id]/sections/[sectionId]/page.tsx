import { notFound } from "next/navigation";
import { fetchStaff, getStaffSession } from "@/features/auth/server";
import QuestionEditor from "@/features/assessments/question-editor";
import { questionsPath, type SectionQuestions } from "@/features/assessments/questions";
import StaffShell from "../../../../_components/staff-shell";

export default async function SectionPage({ params }: PageProps<"/assessments/[id]/sections/[sectionId]">) {
  const staff = await getStaffSession();
  if (!staff) {
    return <main className="workspace"><h1>Staff session unavailable</h1><p>Refresh the page to try again.</p></main>;
  }

  const { id, sectionId } = await params;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(sectionId)) notFound();

  const response = await fetchStaff(questionsPath(id, sectionId));
  if (response?.status === 404) notFound();

  const result = response?.ok ? await response.json().catch(() => null) : null;
  const section: SectionQuestions | null = Array.isArray(result?.data?.questions) ? result.data : null;

  return (
    <StaffShell name={staff.name}>
      <h1>{section?.section_title ?? "Section questions"}</h1>
      {section
        ? <QuestionEditor assessmentId={id} sectionId={sectionId} initial={section} />
        : <p>Could not load these questions. Refresh the page to try again.</p>}
    </StaffShell>
  );
}

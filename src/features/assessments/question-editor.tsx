"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { staffCsrfToken } from "@/features/auth/client";
import QuestionForm from "./question-form";
import { questionsPath, questionTypes, type Question, type SectionQuestions } from "./questions";

export default function QuestionEditor({ assessmentId, sectionId, initial }: {
  assessmentId: string;
  sectionId: string;
  initial: SectionQuestions;
}) {
  const endpoint = questionsPath(assessmentId, sectionId);
  const [questions, setQuestions] = useState(initial.questions);
  const [version, setVersion] = useState(initial.version);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const selected = questions.find((question) => question.id === editing);

  useEffect(() => {
    if (editing === null) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [editing]);

  function select(value: number | "new" | null) {
    setEditing(value);
    setError("");
    setNotice("");
  }

  async function write(data: FormData | null, id?: number) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (data) {
        data.set("version", String(version));
        if (id !== undefined) data.set("_method", "PUT");
      }

      const response = await fetch(id === undefined ? endpoint : `${endpoint}/${id}`, {
        method: data ? "POST" : "DELETE",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "X-XSRF-TOKEN": await staffCsrfToken(),
          ...(!data && { "Content-Type": "application/json" }),
        },
        body: data ?? JSON.stringify({ version }),
      });
      const result = await response.json().catch(() => null);

      if (response.status === 409) {
        setError("This draft changed in another editor. Your unsaved edits are still here. Reload the section before saving a new version.");
        return;
      }
      if (!response.ok || typeof result?.version !== "number" || (data && typeof result?.data?.id !== "number")) {
        const messages = Object.values(result?.errors ?? {}).flat().filter((item) => typeof item === "string");
        setError(messages.join(" ") || (response.status === 413
          ? "The combined uploads are too large. Try smaller images."
          : "Could not save this change. Check your connection and staff session."));
        return;
      }

      setVersion(result.version);
      if (data) {
        const saved: Question = result.data;
        setQuestions((current) => id === undefined
          ? [...current, saved]
          : current.map((question) => question.id === id ? saved : question));
      } else {
        setQuestions((current) => current.filter((question) => question.id !== id));
      }
      setEditing(null);
      setNotice(data ? "Question saved." : "Question removed.");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="draft-stack">
      <Link href={`/assessments/${assessmentId}`} onNavigate={(event) => {
        if (editing !== null && !window.confirm("Leave this section and discard unsaved question edits?")) event.preventDefault();
      }}>Back to draft</Link>

      <div className="draft-controls">
        <button className="primary-button" type="button" disabled={busy || editing !== null}
          onClick={() => select("new")}>Add question</button>
        {notice && <p className="draft-status" role="status">{notice}</p>}
      </div>

      {editing === null && error && <p className="form-error" role="alert">{error}</p>}
      {!questions.length && editing === null && <p>No questions in this section yet.</p>}

      {questions.map((question) => (
        <section className="draft-card question-summary" key={question.id}>
          <h2>{question.prompt}</h2>
          <p className="draft-status">{questionTypes[question.type]} · {question.points} {question.points === 1 ? "point" : "points"}</p>
          {question.image_url && (
            <Image src={question.image_url} alt={question.image_alt ?? ""} width={200} height={120}
              className="question-image" unoptimized />
          )}
          <div className="draft-controls">
            <button className="secondary-button" type="button" disabled={busy || editing !== null}
              aria-label={`Edit question ${question.position}`} onClick={() => select(question.id)}>Edit</button>
            <button className="secondary-button" type="button" disabled={busy || editing !== null}
              aria-label={`Remove question ${question.position}`} onClick={() => {
                if (window.confirm("Remove this question and its images?")) void write(null, question.id);
              }}>Remove</button>
          </div>
        </section>
      ))}

      {editing !== null && (
        <QuestionForm key={editing} question={selected} busy={busy} error={error}
          save={(data) => void write(data, selected?.id)} cancel={() => select(null)} />
      )}
    </div>
  );
}

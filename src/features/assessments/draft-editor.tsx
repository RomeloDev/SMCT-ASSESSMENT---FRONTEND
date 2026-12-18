"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type SubmitEvent } from "react";
import { saveDraft, type DraftInput } from "./client";
import type { AssessmentDraft } from "./draft";

type SectionInput = DraftInput["sections"][number] & { key: string };
type Fields = Omit<DraftInput, "sections"> & { sections: SectionInput[] };
type Feedback = { kind: "success" | "error" | "conflict"; message: string };

function editorFields(draft: AssessmentDraft): Fields {
  return {
    title: draft.title,
    instructions: draft.instructions ?? "",
    version: draft.version,
    sections: draft.sections.map(({ id, title, instructions }) => ({
      id,
      key: `section-${id}`,
      title,
      instructions: instructions ?? "",
    })),
  };
}

export default function DraftEditor({ draft }: { draft: AssessmentDraft }) {
  const [saved, setSaved] = useState(() => editorFields(draft));
  const [fields, setFields] = useState(saved);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const nextKey = useRef(0);
  const moveFocus = useRef<HTMLButtonElement | null>(null);
  const dirty = fields !== saved;

  useLayoutEffect(() => {
    moveFocus.current?.focus();
    moveFocus.current = null;
  }, [fields.sections]);

  useEffect(() => {
    if (!dirty) return;

    function warnOnUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    function warnOnStaffNavigation(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest('a[href="/assessments"]')) {
        if (!window.confirm("Leave this draft and discard your unsaved changes?")) {
          event.preventDefault();
        }
      }
    }

    window.addEventListener("beforeunload", warnOnUnload);
    document.addEventListener("click", warnOnStaffNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", warnOnUnload);
      document.removeEventListener("click", warnOnStaffNavigation, true);
    };
  }, [dirty]);

  function addSection(after?: number) {
    const copy = after === undefined ? undefined : fields.sections[after];
    const section = {
      key: `new-${nextKey.current++}`,
      title: copy?.title ?? "",
      instructions: copy?.instructions ?? "",
    };
    const sections = [...fields.sections];
    sections.splice(after === undefined ? sections.length : after + 1, 0, section);
    setFields({ ...fields, sections });
  }

  function moveSection(index: number, offset: number, control: HTMLButtonElement) {
    const destination = index + offset;
    if (destination < 0 || destination >= fields.sections.length) return;

    const sections = [...fields.sections];
    const [section] = sections.splice(index, 1);
    sections.splice(destination, 0, section);
    moveFocus.current = control;
    setFields({ ...fields, sections });
  }

  function editSection(index: number, field: "title" | "instructions", value: string) {
    setFields({
      ...fields,
      sections: fields.sections.map((section, position) =>
        position === index ? { ...section, [field]: value } : section,
      ),
    });
  }

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || pending || feedback?.kind === "conflict") return;
    setPending(true);
    setFeedback(null);
    setErrors({});

    try {
      const result = await saveDraft(draft.id, {
        title: fields.title,
        instructions: fields.instructions,
        version: fields.version,
        sections: fields.sections.map(({ id, title, instructions }) => ({ id, title, instructions })),
      });

      if (result.draft) {
        const confirmed = editorFields(result.draft);
        setSaved(confirmed);
        setFields(confirmed);
        setFeedback({ kind: "success", message: "Draft saved." });
      } else if (result.status === 409) {
        setFeedback({
          kind: "conflict",
          message: "A newer version of this draft was saved. Your edits are still here. Copy anything you want to keep before reloading the saved draft.",
        });
      } else if (result.status === 422) {
        setErrors(result.errors);
        setFeedback({ kind: "error", message: result.errors.sections?.[0] ?? "Check the draft fields and try again." });
      } else if (result.status === 401 || result.status === 403) {
        setFeedback({ kind: "error", message: "Your staff session ended. Your edits are still here." });
      } else {
        setFeedback({ kind: "error", message: "Could not save the draft. Your edits are still here." });
      }
    } catch {
      setFeedback({ kind: "error", message: "Connection error. Your edits are still here. Try saving again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="draft-editor" method="post" onSubmit={save}>
      <fieldset className="draft-fields" disabled={pending}>
        <div className="draft-card draft-title-card">
          <label htmlFor="draft-title">Assessment title</label>
          <input id="draft-title" value={fields.title} required maxLength={255}
            aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "draft-title-error" : undefined}
            onChange={(event) => setFields({ ...fields, title: event.target.value })} />
          {errors.title && <p className="form-error" id="draft-title-error">{errors.title[0]}</p>}
          <label htmlFor="draft-instructions">Assessment instructions <span>(optional)</span></label>
          <textarea id="draft-instructions" rows={3} value={fields.instructions} maxLength={10000}
            aria-invalid={Boolean(errors.instructions)} aria-describedby={errors.instructions ? "draft-instructions-error" : undefined}
            onChange={(event) => setFields({ ...fields, instructions: event.target.value })} />
          {errors.instructions && <p className="form-error" id="draft-instructions-error">{errors.instructions[0]}</p>}
        </div>

        {fields.sections.map((section, index) => {
          const titleError = errors[`sections.${index}.title`]?.[0];
          const instructionsError = errors[`sections.${index}.instructions`]?.[0];
          return (
            <section className="draft-card" key={section.key} aria-labelledby={`${section.key}-heading`}>
              <div className="draft-section-heading">
                <h2 id={`${section.key}-heading`}>Section {index + 1}</h2>
                <div className="draft-controls">
                  <button className="secondary-button" type="button" aria-disabled={index === 0}
                    aria-label={`Move section ${index + 1} up`} onClick={(event) => moveSection(index, -1, event.currentTarget)}>Move up</button>
                  <button className="secondary-button" type="button" aria-disabled={index === fields.sections.length - 1}
                    aria-label={`Move section ${index + 1} down`} onClick={(event) => moveSection(index, 1, event.currentTarget)}>Move down</button>
                  <button className="secondary-button" type="button" aria-label={`Duplicate section ${index + 1}`}
                    onClick={() => addSection(index)}>Duplicate</button>
                  <button className="secondary-button" type="button" aria-label={`Remove section ${index + 1}`}
                    onClick={() => setFields({ ...fields, sections: fields.sections.filter((_, position) => position !== index) })}>Remove</button>
                </div>
              </div>
              <label htmlFor={`${section.key}-title`}>Section title</label>
              <input id={`${section.key}-title`} value={section.title} required maxLength={255}
                aria-invalid={Boolean(titleError)} aria-describedby={titleError ? `${section.key}-title-error` : undefined}
                onChange={(event) => editSection(index, "title", event.target.value)} />
              {titleError && <p className="form-error" id={`${section.key}-title-error`}>{titleError}</p>}
              <label htmlFor={`${section.key}-instructions`}>Section instructions <span>(optional)</span></label>
              <textarea id={`${section.key}-instructions`} rows={2} value={section.instructions} maxLength={10000}
                aria-invalid={Boolean(instructionsError)} aria-describedby={instructionsError ? `${section.key}-instructions-error` : undefined}
                onChange={(event) => editSection(index, "instructions", event.target.value)} />
              {instructionsError && <p className="form-error" id={`${section.key}-instructions-error`}>{instructionsError}</p>}
              {section.id !== undefined && <Link href={`/assessments/${draft.id}/sections/${section.id}`} onNavigate={(event) => {
                if (dirty && !window.confirm("Leave this draft and discard your unsaved changes?")) event.preventDefault();
              }}>Questions</Link>}
              {errors[`sections.${index}.id`] && <p className="form-error">{errors[`sections.${index}.id`][0]}</p>}
            </section>
          );
        })}

        <button className="secondary-button draft-add" type="button" onClick={() => addSection()}>
          Add section
        </button>
      </fieldset>

      <div className="draft-save-bar">
        <div>
          <p className="draft-status" role="status">
            {pending ? "Saving draft…" : dirty ? "Unsaved changes" : feedback?.kind === "success" ? feedback.message : "All changes saved"}
          </p>
          {feedback && feedback.kind !== "success" && <p className="form-error" role="alert">{feedback.message}</p>}
        </div>
        <button className="primary-button" type="submit" disabled={pending || !dirty || feedback?.kind === "conflict"}>
          {pending ? "Saving…" : "Save draft"}
        </button>
      </div>
    </form>
  );
}

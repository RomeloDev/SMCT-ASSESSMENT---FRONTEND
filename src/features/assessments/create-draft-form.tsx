"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { createDraft } from "./client";

export default function CreateDraftForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function create(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = String(new FormData(event.currentTarget).get("title") ?? "");
    setPending(true);
    setError("");

    try {
      const { draft, errors } = await createDraft(title);
      if (draft) {
        router.push(`/assessments/${draft.id}`);
        return;
      }

      setError(errors.title?.[0] ?? "Could not create the draft. Try again.");
    } catch {
      setError("Connection error. Refresh the list before trying again in case the draft was created.");
    }

    setPending(false);
  }

  return (
    <form className="draft-card" method="post" onSubmit={create}>
      <label htmlFor="new-draft-title">Assessment title</label>
      <div className="draft-create-fields">
        <input id="new-draft-title" name="title" required maxLength={255} disabled={pending} />
        <button className="primary-button" type="submit" disabled={pending}>
          {pending ? "Creating…" : "Create draft"}
        </button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}

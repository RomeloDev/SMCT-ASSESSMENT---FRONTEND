"use client";

import Image from "next/image";
import { useRef, useState, type SubmitEvent } from "react";
import { questionTypes, type Question, type QuestionOption, type QuestionType } from "./questions";

type Option = { key: number; saved?: QuestionOption };

function ImageFields({ prefix, existing }: {
  prefix: string;
  existing?: { image_url: string | null; image_alt: string | null };
}) {
  const name = (field: string) => prefix ? `${prefix}[${field}]` : field;

  return (
    <div className="question-image-fields">
      {existing?.image_url && (
        <Image src={existing.image_url} alt={existing.image_alt ?? ""} width={200} height={120}
          className="question-image" unoptimized />
      )}
      <label>Image <span>(optional, PNG, JPEG or WebP)</span>
        <input type="file" name={name("image")} accept="image/png,image/jpeg,image/webp" />
      </label>
      <label>Image alternative text
        <input name={name("image_alt")} defaultValue={existing?.image_alt ?? ""} maxLength={500} />
      </label>
      {existing?.image_url && (
        <label className="question-toggle">
          <input type="checkbox" name={name("remove_image")} value="1" /> Remove image
        </label>
      )}
    </div>
  );
}

export default function QuestionForm({ question, busy, error, save, cancel }: {
  question?: Question;
  busy: boolean;
  error: string;
  save: (data: FormData) => void;
  cancel: () => void;
}) {
  const [type, setType] = useState<QuestionType>(question?.type ?? "single_choice");
  const [grading, setGrading] = useState(question?.grading_mode ?? "automatic");
  const [options, setOptions] = useState<Option[]>(() =>
    question?.options.length ? question.options.map((saved, key) => ({ key, saved })) : [{ key: 0 }, { key: 1 }],
  );
  const nextKey = useRef(options.length);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const data = new FormData(event.currentTarget);
    data.set("required", data.has("required") ? "1" : "0");
    if (type === "single_choice") {
      const correct = data.get("correct_option");
      data.delete("correct_option");
      options.forEach(({ key }, index) => {
        data.set(`options[${index}][is_correct]`, correct === String(key) ? "1" : "0");
      });
    }
    if (type === "short_answer" && grading === "automatic") {
      const answers = String(data.get("answer_lines") ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      data.delete("answer_lines");
      answers.forEach((answer, index) => data.set(`accepted_answers[${index}]`, answer));
    }
    save(data);
  }

  return (
    <form className="draft-card draft-title-card question-form" method="post"
      encType="multipart/form-data" onSubmit={submit}>
      <h2>{question ? "Edit question" : "Add question"}</h2>
      <fieldset className="draft-fields question-fields" disabled={busy}>
        <label>Question type
          <select name="type" value={type} onChange={(event) => setType(event.target.value as QuestionType)}>
            {Object.entries(questionTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>Prompt
          <textarea name="prompt" rows={3} defaultValue={question?.prompt ?? ""} required maxLength={10000} />
        </label>
        <label>Points
          <input type="number" name="points" min={1} max={4294967295} defaultValue={question?.points ?? 1} required />
        </label>
        <label className="question-toggle">
          <input type="checkbox" name="required" defaultChecked={question?.required ?? true} /> Required
        </label>
        <ImageFields prefix="" existing={question} />

        {type === "single_choice" && (
          <div className="question-options">
            <h3>Answer choices</h3>
            {options.map(({ key, saved }, index) => (
              <fieldset className="question-option" key={key}>
                <legend>Choice {index + 1}</legend>
                {saved && <input type="hidden" name={`options[${index}][id]`} value={saved.id} />}
                <label>Choice text
                  <input name={`options[${index}][label]`} defaultValue={saved?.label ?? ""} maxLength={500} />
                </label>
                <ImageFields prefix={`options[${index}]`} existing={saved} />
                <div className="draft-controls">
                  <label className="question-toggle">
                    <input type="radio" name="correct_option" value={key} defaultChecked={saved?.is_correct} />
                    Correct answer
                  </label>
                  <button className="secondary-button" type="button" disabled={options.length <= 2}
                    onClick={() => setOptions(options.filter((option) => option.key !== key))}>Remove choice</button>
                </div>
              </fieldset>
            ))}
            <button className="secondary-button" type="button" disabled={options.length >= 10}
              onClick={() => setOptions([...options, { key: nextKey.current++ }])}>Add choice</button>
          </div>
        )}

        {type === "short_answer" && (
          <>
            <label>Grading
              <select name="grading_mode" value={grading}
                onChange={(event) => setGrading(event.target.value === "manual" ? "manual" : "automatic")}>
                <option value="automatic">Accepted answers</option>
                <option value="manual">Manual review</option>
              </select>
            </label>
            {grading === "automatic" && (
              <label>Accepted answers <span>(one per line)</span>
                <textarea name="answer_lines" rows={3} defaultValue={question?.accepted_answers?.join("\n") ?? ""} required />
              </label>
            )}
          </>
        )}

        {type === "written" && (
          <label>Private grading guidance <span>(optional)</span>
            <textarea name="rubric" rows={3} defaultValue={question?.rubric ?? ""} maxLength={10000} />
          </label>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="draft-controls">
          <button className="primary-button" type="submit">{busy ? "Saving…" : "Save question"}</button>
          <button className="secondary-button" type="button" onClick={cancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  );
}

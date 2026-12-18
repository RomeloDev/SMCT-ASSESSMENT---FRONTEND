"use client";

import { useState, type SubmitEvent } from "react";
import { postStaffSession } from "../client";

export default function SignInForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");

    try {
      const response = await postStaffSession("login", {
        email: form.get("email"),
        password: form.get("password"),
      });

      if (response.ok) {
        window.location.replace("/assessments");
        return;
      }

      if (response.status === 422) {
        setError("Check your email and password, then try again.");
      } else if (response.status === 429) {
        setError("Too many attempts. Wait a minute and try again.");
      } else {
        setError("Sign-in is unavailable. Please try again.");
      }
    } catch {
      setError("Could not connect. Check your connection and try again.");
    }

    setPending(false);
  }

  return (
    <form className="sign-in-form" method="post" onSubmit={signIn}>
      <label htmlFor="email">Work email</label>
      <input id="email" name="email" type="email" autoComplete="username" maxLength={255} required />

      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required />

      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button" type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import { postStaffSession } from "../client";

export default function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function recheckSession(event: PageTransitionEvent) {
      if (event.persisted) {
        window.location.reload();
      }
    }

    window.addEventListener("pageshow", recheckSession);
    return () => window.removeEventListener("pageshow", recheckSession);
  }, []);

  async function signOut() {
    setPending(true);
    setError("");

    try {
      const response = await postStaffSession("logout");

      if (response.ok || response.status === 401) {
        window.location.replace("/login");
        return;
      }
    } catch {
      // Keep the page available so staff can retry sign-out.
    }

    setError("Could not sign out. Please try again.");
    setPending(false);
  }

  return (
    <div className="sign-out">
      <button className="secondary-button" type="button" onClick={signOut} disabled={pending}>
        {pending ? "Signing out…" : "Sign out"}
      </button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  );
}

const staffApi = "/api/v1/staff";

export async function staffCsrfToken() {
  const csrf = await fetch(`${staffApi}/csrf`, { cache: "no-store" });
  const token = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("XSRF-TOKEN="))
    ?.slice("XSRF-TOKEN=".length);

  if (!csrf.ok || !token) {
    throw new Error("Could not initialize a secure staff session");
  }

  return decodeURIComponent(token);
}

export async function postStaffSession(
  action: "login" | "logout",
  body?: { email: FormDataEntryValue | null; password: FormDataEntryValue | null },
) {
  return fetch(`${staffApi}/${action}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": await staffCsrfToken(),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

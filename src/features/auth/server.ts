import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function fetchStaff(path: `/api/v1/staff/${string}`) {
  const cookie = (await headers()).get("cookie");
  if (!cookie) {
    redirect("/login");
  }

  const laravel = process.env.LARAVEL_ORIGIN ?? "http://127.0.0.1:8000";
  const response = await fetch(`${laravel}${path}`, {
    cache: "no-store",
    headers: { cookie, Accept: "application/json" },
    redirect: "error",
  }).catch(() => null);

  if (response?.status === 401 || response?.status === 403) {
    redirect("/login");
  }

  return response;
}

export async function getStaffSession(): Promise<{ name: string } | null> {
  const response = await fetchStaff("/api/v1/staff/me");

  if (!response?.ok) {
    return null;
  }

  const profile: unknown = await response.json().catch(() => null);
  if (typeof profile !== "object" || profile === null || !("data" in profile)) {
    return null;
  }

  const staff = profile.data;
  if (
    typeof staff !== "object" || staff === null ||
    !("id" in staff) || typeof staff.id !== "number" ||
    !("email" in staff) || typeof staff.email !== "string" ||
    !("name" in staff) || typeof staff.name !== "string"
  ) {
    return null;
  }

  return { name: staff.name };
}

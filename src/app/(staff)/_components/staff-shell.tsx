import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import SignOutButton from "@/features/auth/components/sign-out-button";

export default function StaffShell({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="staff-shell">
      <header className="staff-header">
        <Image className="staff-logo" src="/smct%20new.png" alt="SMCT" loading="eager" width={63} height={35} />
        <div className="staff-controls">
          <span className="staff-name">{name}</span>
          <SignOutButton />
        </div>
      </header>

      <nav className="staff-nav" aria-label="Staff navigation">
        <Link className="staff-nav-link" href="/assessments" aria-current="page" prefetch={false}>
          <span className="assessment-icon" aria-hidden="true" />
          Assessments
        </Link>
      </nav>

      <main className="workspace">{children}</main>
    </div>
  );
}

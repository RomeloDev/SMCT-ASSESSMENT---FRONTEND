import type { Metadata } from "next";
import Image from "next/image";
import SignInForm from "@/features/auth/components/sign-in-form";

export const metadata: Metadata = { title: "Staff sign-in" };

export default function LoginPage() {
  return (
    <main className="sign-in">
      <section className="sign-in-card" aria-labelledby="sign-in-title">
        <Image className="sign-in-logo" src="/smct%20new.png" alt="SMCT" loading="eager" width={126} height={70} />
        <h1 id="sign-in-title">Staff sign-in</h1>
        <SignInForm />
      </section>
    </main>
  );
}

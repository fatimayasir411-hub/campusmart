import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import ErrorText from "../../_components/ErrorText";
import PasswordInput from "../../_components/PasswordInput";
import { login } from "@/lib/actions";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { homeFor, safeNext } from "@/lib/validation";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const raw = (await searchParams).next;
  const session = await getSession();
  if (session) redirect(raw ? safeNext(raw) : homeFor(session.role)); // already logged in
  const next = raw ? safeNext(raw) : "";
  return (
    <form action={login} className="space-y-3">
      <h1 className="title text-center">Login</h1>
      <Suspense><ErrorText /></Suspense>
      {next && <input type="hidden" name="next" value={next} />}
      <label className="block space-y-1">Email<input name="email" type="email" required autoComplete="email" className="input" /></label>
      <div><span className="mb-1 block">Password</span><PasswordInput autoComplete="current-password" /></div>
      <button className="btn w-full">Login</button>
      <p className="text-sm">No account? <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="link">Register</Link></p>
    </form>
  );
}

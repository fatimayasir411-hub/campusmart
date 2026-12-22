import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import ErrorText from "../../_components/ErrorText";
import PasswordInput from "../../_components/PasswordInput";
import RoleFields from "../../_components/RoleFields";
import { register } from "@/lib/actions";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <form action={register} className="space-y-3">
      <h1 className="title text-center">Create account</h1>
      <Suspense><ErrorText /></Suspense>
      <label className="block space-y-1">Name<input name="name" required autoComplete="name" className="input" /></label>
      <label className="block space-y-1">Email<input name="email" type="email" required autoComplete="email" className="input" /></label>
      <div><span className="mb-1 block">Password</span><PasswordInput autoComplete="new-password" minLength={8} /></div>
      <RoleFields />
      <button className="btn w-full">Register</button>
      <p className="text-sm">Have an account? <Link href="/login" className="link">Login</Link></p>
    </form>
  );
}

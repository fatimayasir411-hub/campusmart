"use client";
// Password box with a Show / Hide toggle
import { useState } from "react";

export default function PasswordInput({ autoComplete, minLength }: { autoComplete: string; minLength?: number }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input name="password" type={show ? "text" : "password"} required minLength={minLength} autoComplete={autoComplete} className="input pr-16" aria-label="Password" />
      <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-sky-300">
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

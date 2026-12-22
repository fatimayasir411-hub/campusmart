"use client";
// Shows ?error=... messages that server actions send back.
// Read on the client so the page itself can stay static (ISR).
import { useSearchParams } from "next/navigation";

export default function ErrorText() {
  const error = useSearchParams().get("error");
  if (!error) return null;
  return <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/15 p-3 text-red-200">{error}</p>;
}

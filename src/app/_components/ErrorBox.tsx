"use client";
// Shared error screen. "Try again" asks the server for the page again, then clears the error.
import { startTransition } from "react";
import { useRouter } from "next/navigation";

export default function ErrorBox({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div role="alert" className="card text-center">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <button className="btn mt-4" onClick={() => startTransition(() => { router.refresh(); reset(); })}>Try again</button>
    </div>
  );
}

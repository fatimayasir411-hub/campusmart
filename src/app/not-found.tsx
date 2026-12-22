import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md p-10 text-center">
      <h1 className="title">Page not found</h1>
      <Link href="/" className="btn mt-4">Go home</Link>
    </main>
  );
}

import Link from "next/link";

// Centred glass layout for the login and register pages
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <Link href="/" className="mb-6 font-display text-4xl font-bold text-white">Campus<span className="text-sky-400">Mart</span></Link>
      <div className="card w-full max-w-sm p-8">{children}</div>
    </main>
  );
}

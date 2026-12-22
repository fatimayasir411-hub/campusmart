// Checkout progress: Cart -> Details -> Confirmed
const STEPS = ["Cart", "Details", "Confirmed"];

export default function Steps({ at }: { at: number }) {
  return (
    <ol className="mb-6 flex items-center gap-2 text-sm">
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={`grid h-7 w-7 place-items-center rounded-full border text-xs font-bold ${i <= at ? "border-sky-300/60 bg-navy-600 text-white" : "border-white/15 text-slate-500"}`}>{i < at ? "✓" : i + 1}</span>
          <span className={i <= at ? "text-white" : "text-slate-500"}>{s}</span>
          {i < STEPS.length - 1 && <span className="h-px w-2 bg-white/15 sm:mx-1 sm:w-8" />}
        </li>
      ))}
    </ol>
  );
}

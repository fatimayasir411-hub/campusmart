"use client";
// Quantity picker used inside the reserve form (sends "qty")
import { useState } from "react";

export default function QtyPicker({ max }: { max: number }) {
  const [qty, setQty] = useState(1);
  const limit = Math.max(1, Math.min(10, max));
  return (
    <div className="flex items-center gap-2">
      <button type="button" aria-label="Decrease" className="btn-ghost px-3 py-1" onClick={() => setQty(Math.max(1, qty - 1))}>-</button>
      <input name="qty" aria-label="Quantity" readOnly value={qty} className="input w-14 text-center" />
      <button type="button" aria-label="Increase" className="btn-ghost px-3 py-1" onClick={() => setQty(Math.min(limit, qty + 1))}>+</button>
    </div>
  );
}

"use client";
// Register form part: choose Buyer or Seller. Seller details only appear for sellers.
import { useState } from "react";

export default function RoleFields() {
  const [role, setRole] = useState("BUYER");
  const [type, setType] = useState("STUDENT");
  return (
    <>
      <fieldset>
        <legend className="mb-1">I want to</legend>
        <div className="grid grid-cols-2 gap-2">
          {[["BUYER", "Buy"], ["VENDOR", "Sell (vendor)"]].map(([value, label]) => (
            <label key={value} className={`cursor-pointer rounded-xl border p-2 text-center ${role === value ? "border-sky-400 bg-sky-400/20" : "border-white/15 bg-white/5"}`}>
              <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {role === "VENDOR" && (
        <div className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-3">
          <label className="block space-y-1">Shop name<input name="shopName" required minLength={3} className="input" /></label>
          <label className="block space-y-1">I am a
            <select name="sellerType" value={type} onChange={(e) => setType(e.target.value)} className="input">
              <option value="STUDENT">Student (individual seller)</option>
              <option value="SOCIETY">Student society</option>
              <option value="OUTSIDE">Outside seller (not a student)</option>
            </select>
          </label>
          {type !== "OUTSIDE" && (
            <>
              <label className="block space-y-1">Student ID (registration no.)<input name="studentId" required placeholder="FA22-BCS-123" className="input" /></label>
              <label className="block space-y-1">Department<input name="department" placeholder="Computer Science" className="input" /></label>
            </>
          )}
          <label className="block space-y-1">Phone<input name="phone" type="tel" required placeholder="0300-1234567" className="input" /></label>
          <p className="text-xs muted">New shops are reviewed by the admin before they can list products.</p>
        </div>
      )}
    </>
  );
}

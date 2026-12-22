"use client";
// Debounced search: 400 ms after the user stops typing it updates ?q= in the URL
// (router.replace, so no history spam) and shows suggestions from GET /api/products (CSR).
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Suggestion = { id: number; title: string };

export default function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const [text, setText] = useState(urlQ);
  const [query, setQuery] = useState(""); // debounced text for suggestions
  const [focused, setFocused] = useState(false);
  const typed = useRef(false); // only change the URL after the user actually typed
  const sent = useRef(urlQ); // last search we put in the URL
  const input = useRef<HTMLInputElement>(null);

  // When the URL changes from somewhere else (filters, links), show its query in the box.
  // Never while the user is in the box: a slow page load must not bring old text back.
  useEffect(() => {
    if (document.activeElement === input.current) return;
    sent.current = urlQ;
    setText(urlQ);
  }, [urlQ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(text.trim());
      if (!typed.current) return;
      typed.current = false;
      if (pathname !== "/products" || text === sent.current) return;
      sent.current = text;
      const next = new URLSearchParams(params.toString());
      if (text) next.set("q", text);
      else next.delete("q");
      for (const key of ["page", "after", "before"]) next.delete(key); // back to the first page
      router.replace(`/products?${next.toString()}`);
    }, 400);
    return () => clearTimeout(timer);
  }, [text, params, pathname, router]);

  const { data } = useSWR<{ items: Suggestion[] }>(query.length >= 2 ? `/api/products?q=${encodeURIComponent(query)}` : null, (url: string) =>
    fetch(url).then((r) => r.json()),
  );
  const suggestions = data?.items.slice(0, 5) ?? [];

  return (
    <form
      action="/products"
      role="search"
      className="relative"
      onSubmit={(e) => { e.preventDefault(); typed.current = false; sent.current = text; router.push(`/products?q=${encodeURIComponent(text)}`); }}
    >
      <input
        ref={input}
        type="search"
        name="q"
        aria-label="Search products"
        placeholder="Search products..."
        className="input lg:w-64"
        value={text}
        autoComplete="off"
        onChange={(e) => { typed.current = true; setText(e.target.value); }}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
      />
      {focused && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-xl border border-white/10 bg-navy-900/95 shadow-2xl backdrop-blur-xl">
          {suggestions.map((s) => (
            <li key={s.id}>
              <Link href={`/products/${s.id}`} className="block px-3 py-2 text-sm hover:bg-white/10">{s.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

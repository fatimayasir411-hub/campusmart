"use client";
// Shared hook: asks /api/me who is logged in. SWR shares one request between all components.
import useSWR from "swr";

type Me = { user: { id: number; name: string; role: "BUYER" | "VENDOR" | "ADMIN" } | null; wishlist: number[] };

export function useMe() {
  return useSWR<Me>("/api/me", (url: string) => fetch(url).then((r) => r.json()));
}

export function dashboardFor(role: string) {
  return role === "ADMIN" ? "/admin" : role === "VENDOR" ? "/vendor/dashboard" : "/account";
}

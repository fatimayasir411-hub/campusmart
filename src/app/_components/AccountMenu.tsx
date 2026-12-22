"use client";
// Header buttons: Login/Register for visitors, Dashboard/Logout for logged-in users
import Link from "next/link";
import { logout } from "@/lib/actions";
import { dashboardFor, useMe } from "./useMe";

export default function AccountMenu() {
  const { data, mutate } = useMe();
  if (data?.user) {
    return (
      <div className="flex items-center gap-2">
        <Link href={dashboardFor(data.user.role)} className="btn py-1.5">Hi, {data.user.name.split(" ")[0]}</Link>
        <form action={async () => { await mutate({ user: null, wishlist: [] }, { revalidate: false }); await logout(); }}><button className="btn-ghost py-1.5">Logout</button></form>
      </div>
    );
  }
  return (
    <div className="flex gap-2">
      <Link href="/login" className="btn-ghost py-1.5">Login</Link>
      <Link href="/register" className="btn py-1.5">Register</Link>
    </div>
  );
}

import Sidebar from "../../_components/Sidebar";
import { requireRole } from "@/lib/auth";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  await requireRole("BUYER", "VENDOR", "ADMIN");
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <Sidebar title="My account" links={[["/account", "Overview"], ["/account/orders", "Orders"], ["/account/wishlist", "Wishlist"]]} />
      <section className="flex-1">{children}</section>
    </div>
  );
}

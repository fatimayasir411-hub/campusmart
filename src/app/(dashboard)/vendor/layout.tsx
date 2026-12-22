import Sidebar from "../../_components/Sidebar";
import { requireRole } from "@/lib/auth";

export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  await requireRole("VENDOR");
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <Sidebar title="Vendor" links={[["/vendor/dashboard", "Dashboard"], ["/vendor/products", "Products"], ["/vendor/products/new", "Add product"], ["/vendor/orders", "Orders"]]} />
      <section className="flex-1">{children}</section>
    </div>
  );
}

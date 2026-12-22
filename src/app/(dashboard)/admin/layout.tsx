import Sidebar from "../../_components/Sidebar";
import { requireRole } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("ADMIN");
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <Sidebar title="Admin" links={[["/admin", "Overview"], ["/admin/vendors", "Vendors"], ["/admin/reports", "Reports"]]} />
      <section className="flex-1">{children}</section>
    </div>
  );
}

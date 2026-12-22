import { setVendorStatus } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

const typeLabel = { STUDENT: "Student", SOCIETY: "Society", OUTSIDE: "Outside seller" };
const badge = { PENDING: "bg-amber-400/20 text-amber-200", APPROVED: "bg-emerald-400/20 text-emerald-200", SUSPENDED: "bg-red-400/20 text-red-200" };

// Admin approves new vendors and can suspend them (their products leave the catalogue)
export default async function AdminVendors() {
  await requireRole("ADMIN");
  const vendors = await db.vendor.findMany({
    orderBy: [{ status: "asc" }, { id: "desc" }], // pending first
    include: { user: { select: { email: true } }, _count: { select: { products: true } } },
  });
  return (
    <>
      <h1 className="title mb-4">Vendors</h1>
      <div className="overflow-x-auto">
        <table className="table-glass">
          <thead><tr><th>Shop</th><th>Seller</th><th>Contact</th><th>Products</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v.id}>
                <td><b>{v.name}</b><br /><span className="text-xs muted">{v.user.email}</span></td>
                <td>{typeLabel[v.sellerType]}{v.studentId && <><br /><span className="text-xs muted">{v.studentId} · {v.department}</span></>}</td>
                <td className="text-sm">{v.phone}</td>
                <td>{v._count.products}</td>
                <td><span className={`rounded-full px-2 py-0.5 text-xs ${badge[v.status]}`}>{v.status}</span></td>
                <td>
                  <form action={setVendorStatus.bind(null, v.id)} className="flex gap-2">
                    {v.status !== "APPROVED" && <button name="status" value="APPROVED" className="link">Approve</button>}
                    {v.status !== "SUSPENDED" && <button name="status" value="SUSPENDED" className="text-red-300 hover:underline">Suspend</button>}
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

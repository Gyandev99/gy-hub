import { Suspense } from "react";
import { Users, Receipt, Shield, Crown } from "lucide-react";
import prisma from "@/lib/prisma";

async function UsersAndOrdersContent() {
  const [users, orders] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        subscriptions: {
          where: { status: "ACTIVE" },
          include: { plan: true },
        },
        _count: { select: { orders: true, downloads: true } },
      },
    }),
    prisma.order.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        items: true,
      },
    }),
  ]);

  return (
    <div className="space-y-8">
      {/* Registered Users Table */}
      <section className="rounded-2xl border border-white/10 bg-[#151821] p-6">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[#F5C451]" />
          <h2 className="text-lg font-bold text-white">
            Registered Accounts ({users.length})
          </h2>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#9CA3AF] uppercase">
                <th className="py-3 pr-4">Member</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Active Plan</th>
                <th className="py-3 pr-4">Activity</th>
                <th className="py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3.5 pr-4">
                    <p className="font-bold text-white">{u.name}</p>
                    <p className="text-[#9CA3AF]">{u.email}</p>
                  </td>
                  <td className="py-3.5 pr-4">
                    {u.role === "ADMIN" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F5C451]/15 px-2.5 py-0.5 font-bold text-[#F5C451]">
                        <Shield className="h-3 w-3" />
                        ADMIN
                      </span>
                    ) : (
                      <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[#9CA3AF]">
                        CUSTOMER
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 pr-4">
                    {u.subscriptions[0] ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                        <Crown className="h-3.5 w-3.5" />
                        {u.subscriptions[0].plan?.name}
                      </span>
                    ) : (
                      <span className="text-[#9CA3AF]">Free Explorer</span>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 text-[#9CA3AF]">
                    {u._count.orders} orders • {u._count.downloads} downloads
                  </td>
                  <td className="py-3.5 text-[#9CA3AF]">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Orders Ledger */}
      <section className="rounded-2xl border border-white/10 bg-[#151821] p-6">
        <div className="flex items-center gap-2">
          <Receipt className="h-5 w-5 text-[#F5C451]" />
          <h2 className="text-lg font-bold text-white">
            Recent Orders & Payments ({orders.length})
          </h2>
        </div>

        <div className="mt-5 space-y-3">
          {orders.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">
              No orders placed yet. Test the checkout flow from the Pricing page!
            </p>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#111319] p-4 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-[#F5C451]">
                    {ord.orderNumber}
                  </span>
                  <p className="mt-0.5 font-semibold text-white">
                    {ord.items.length > 0
                      ? ord.items.map((i) => i.productName).join(", ")
                      : ord.couponCode?.startsWith("PLAN:")
                        ? `Subscription (${ord.couponCode.replace("PLAN:", "")})`
                        : "GY HUB Order"}
                  </p>
                  <p className="text-[#9CA3AF]">
                    {ord.user?.name} ({ord.user?.email})
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-extrabold text-white">
                    {ord.currency === "USD" ? `$${ord.totalAmount}` : `₹${ord.totalAmount}`}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      ord.status === "PAID"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {ord.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-8 text-center text-sm text-[#9CA3AF]">
          Loading users and order ledger...
        </div>
      }
    >
      <UsersAndOrdersContent />
    </Suspense>
  );
}
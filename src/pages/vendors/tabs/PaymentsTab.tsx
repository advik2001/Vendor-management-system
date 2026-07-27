import { useOutletContext } from "react-router-dom";
import type { Vendor } from "@/types/vendor";
import type { PaymentStatus } from "@/types/vendorDetails";
import { useVendorPayments } from "@/hooks/useVendorDetails";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { cn } from "@/utils/cn";

const STATUS_CLASS: Record<PaymentStatus, string> = {
  Paid: "bg-success-50 text-success-700",
  Pending: "bg-warning-50 text-warning-700",
  Overdue: "bg-danger-50 text-danger-700",
};

export function PaymentsTab() {
  const { vendor } = useOutletContext<{ vendor: Vendor }>();
  const { data: payments, isLoading } = useVendorPayments(vendor.id);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (!payments || payments.length === 0) {
    return <p className="py-12 text-center text-sm text-neutral-500">No payment records found.</p>;
  }

  const sorted = [...payments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-sm">
        <thead className="bg-neutral-50">
          <tr className="text-left text-xs font-semibold uppercase tracking-wide text-neutral-500">
            <th className="px-4 py-3">Reference</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Method</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {sorted.map((payment) => (
            <tr key={payment.id}>
              <td className="px-4 py-3 font-medium text-neutral-800">{payment.reference}</td>
              <td className="px-4 py-3 text-neutral-600">{formatDate(payment.date)}</td>
              <td className="px-4 py-3 text-neutral-600">{formatCurrency(payment.amount)}</td>
              <td className="px-4 py-3 text-neutral-600">{payment.method}</td>
              <td className="px-4 py-3">
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_CLASS[payment.status])}>
                  {payment.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

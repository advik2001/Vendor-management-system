import { useOutletContext } from "react-router-dom";
import type { Vendor } from "@/types/vendor";
import { useVendorContacts } from "@/hooks/useVendorDetails";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

export function ContactsTab() {
  const { vendor } = useOutletContext<{ vendor: Vendor }>();
  const { data: contacts, isLoading } = useVendorContacts(vendor.id);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (!contacts || contacts.length === 0) {
    return <p className="py-12 text-center text-sm text-neutral-500">No contacts on file.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {contacts.map((contact) => (
        <Card key={contact.id} className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-medium text-neutral-900">{contact.name}</p>
              <p className="text-sm text-neutral-500">{contact.designation}</p>
            </div>
            {contact.isPrimary && (
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                Primary
              </span>
            )}
          </div>
          <div className="mt-3 flex flex-col gap-1 text-sm text-neutral-600">
            <span>{contact.email}</span>
            <span>{contact.phone}</span>
          </div>
        </Card>
      ))}
    </div>
  );
}

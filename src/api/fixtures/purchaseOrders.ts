import type { PurchaseOrder } from "@/types/vendor";
import { VENDOR_CATEGORIES } from "@/constants/vendorStatus";
import { createSeededRandom, pick, randomInt } from "./seededRandom";
import { VENDORS } from "./vendors";

// Weighted so most historical months are "Delivered", while the most recent
// couple of months still have a realistic mix of Open/In Progress orders.
function statusForMonthsAgo(rng: () => number, monthsAgo: number): PurchaseOrder["status"] {
  if (monthsAgo <= 1) {
    const pool: PurchaseOrder["status"][] = [
      "Open", "Open", "In Progress", "In Progress", "In Progress", "Delivered",
    ];
    return pick(rng, pool);
  }
  if (monthsAgo <= 3) {
    const pool: PurchaseOrder["status"][] = [
      "In Progress", "Delivered", "Delivered", "Delivered", "Cancelled",
    ];
    return pick(rng, pool);
  }
  const pool: PurchaseOrder["status"][] = [
    "Delivered", "Delivered", "Delivered", "Delivered", "Cancelled",
  ];
  return pick(rng, pool);
}

function pad(num: number, size: number): string {
  return String(num).padStart(size, "0");
}

function generatePurchaseOrders(): PurchaseOrder[] {
  const rng = createSeededRandom(20260202);
  const months = 12;
  const ordersPerMonth = 22;
  const orders: PurchaseOrder[] = [];
  let counter = 1;

  for (let monthsAgo = months - 1; monthsAgo >= 0; monthsAgo--) {
    for (let i = 0; i < ordersPerMonth; i++) {
      const orderDate = new Date();
      orderDate.setMonth(orderDate.getMonth() - monthsAgo);
      orderDate.setDate(randomInt(rng, 1, 27));

      const deliveryDate = new Date(orderDate);
      deliveryDate.setDate(deliveryDate.getDate() + randomInt(rng, 10, 45));

      const vendor = pick(rng, VENDORS);
      const status = statusForMonthsAgo(rng, monthsAgo);

      orders.push({
        id: `po-${pad(counter, 5)}`,
        poNumber: `PO-${orderDate.getFullYear()}-${pad(counter, 5)}`,
        vendorId: vendor.id,
        category: pick(rng, VENDOR_CATEGORIES),
        date: orderDate.toISOString(),
        deliveryDate: deliveryDate.toISOString(),
        amount: randomInt(rng, 25_000, 3_200_000),
        status,
      });
      counter += 1;
    }
  }

  return orders;
}

export const PURCHASE_ORDERS: PurchaseOrder[] = generatePurchaseOrders();

import type { Vendor, VendorStatus } from "@/types/vendor";
import { VENDOR_CATEGORIES } from "@/constants/vendorStatus";
import { CERTIFICATIONS, PAYMENT_TERMS } from "@/constants/vendorForm";
import {
  createSeededRandom,
  pick,
  pickMultiple,
  randomFloat,
  randomInt,
} from "./seededRandom";

const NAME_STEMS = [
  "Aarav", "Bright", "Sunrise", "Everest", "Global", "Prime", "Apex", "Metro",
  "Silver", "Horizon", "Unity", "Vertex", "Zenith", "Pioneer", "Crown", "Shree",
  "National", "Continental", "Precision", "Skyline", "Vantage", "Nova", "Orbit",
  "Falcon", "Anchor", "Meridian", "Sterling", "Granite", "Emerald", "Radiant",
];

const NAME_SUFFIXES = [
  "Industries", "Enterprises", "Pvt Ltd", "Solutions", "Traders", "Corporation",
  "Systems", "Group", "Associates", "Ltd", "Technologies", "Works",
];

const CONTACT_FIRST_NAMES = [
  "Aditya", "Priya", "Rohan", "Ananya", "Vikram", "Sneha", "Karan", "Isha",
  "Arjun", "Meera", "Rahul", "Divya", "Sanjay", "Neha", "Amit", "Pooja",
  "Rajesh", "Kavya", "Nikhil", "Shreya",
];

const CONTACT_LAST_NAMES = [
  "Sharma", "Verma", "Iyer", "Nair", "Reddy", "Gupta", "Mehta", "Joshi",
  "Kapoor", "Rao", "Chatterjee", "Desai", "Malhotra", "Pillai", "Agarwal",
];

const CITY_STATE_PAIRS: Array<{ city: string; state: string }> = [
  { city: "Mumbai", state: "Maharashtra" },
  { city: "Delhi", state: "Delhi" },
  { city: "Bengaluru", state: "Karnataka" },
  { city: "Hyderabad", state: "Telangana" },
  { city: "Chennai", state: "Tamil Nadu" },
  { city: "Pune", state: "Maharashtra" },
  { city: "Kolkata", state: "West Bengal" },
  { city: "Ahmedabad", state: "Gujarat" },
  { city: "Jaipur", state: "Rajasthan" },
  { city: "Noida", state: "Uttar Pradesh" },
];

const BANKS = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra Bank"];

const VENDOR_COUNT = 56;

// Weighted so every status is represented but the mix looks realistic
// (most vendors approved/active, a smaller pending queue, a few flagged).
const STATUS_WEIGHTS: Array<[VendorStatus, number]> = [
  ["Approved", 32],
  ["Pending", 9],
  ["On Hold", 6],
  ["Rejected", 5],
  ["Blacklisted", 4],
];

function buildStatusPool(): VendorStatus[] {
  const pool: VendorStatus[] = [];
  for (const [status, count] of STATUS_WEIGHTS) {
    for (let i = 0; i < count; i++) pool.push(status);
  }
  return pool;
}

function pad(num: number, size: number): string {
  return String(num).padStart(size, "0");
}

function randomGstNumber(rng: () => number, stateCode: string): string {
  const panLike = randomPanNumber(rng);
  const entityCode = randomInt(rng, 1, 9);
  return `${stateCode}${panLike}${entityCode}Z${randomInt(rng, 0, 9)}`;
}

function randomPanNumber(rng: () => number): string {
  const letters = () =>
    Array.from({ length: 5 }, () =>
      String.fromCharCode(65 + Math.floor(rng() * 26)),
    ).join("");
  const digits = () => String(randomInt(rng, 1000, 9999));
  const lastLetter = String.fromCharCode(65 + Math.floor(rng() * 26));
  return `${letters()}${digits()}${lastLetter}`;
}

function randomIsoDateWithinDays(rng: () => number, daysBack: number): string {
  const now = Date.now();
  const past = now - randomInt(rng, 0, daysBack) * 24 * 60 * 60 * 1000;
  return new Date(past).toISOString();
}

const STATE_GST_CODES: Record<string, string> = {
  Maharashtra: "27",
  Delhi: "07",
  Karnataka: "29",
  Telangana: "36",
  "Tamil Nadu": "33",
  "West Bengal": "19",
  Gujarat: "24",
  Rajasthan: "08",
  "Uttar Pradesh": "09",
};

function generateVendors(): Vendor[] {
  const rng = createSeededRandom(20260101);
  const statusPool = buildStatusPool();
  // Pad/trim the weighted pool to exactly match VENDOR_COUNT, then shuffle deterministically.
  while (statusPool.length < VENDOR_COUNT) statusPool.push("Approved");
  const shuffledStatuses = statusPool
    .slice(0, VENDOR_COUNT)
    .sort(() => rng() - 0.5);

  const usedNames = new Set<string>();

  return Array.from({ length: VENDOR_COUNT }, (_, index) => {
    let name = "";
    do {
      name = `${pick(rng, NAME_STEMS)} ${pick(rng, NAME_SUFFIXES)}`;
    } while (usedNames.has(name));
    usedNames.add(name);

    const category = pick(rng, VENDOR_CATEGORIES);
    const { city, state } = pick(rng, CITY_STATE_PAIRS);
    const status = shuffledStatuses[index];
    const contactFirst = pick(rng, CONTACT_FIRST_NAMES);
    const contactLast = pick(rng, CONTACT_LAST_NAMES);
    const rating =
      status === "Blacklisted"
        ? randomFloat(rng, 1.0, 2.4)
        : status === "Rejected"
          ? randomFloat(rng, 1.5, 3.0)
          : randomFloat(rng, 2.8, 5.0);

    const createdDaysAgo = randomInt(rng, 60, 900);
    const createdAt = randomIsoDateWithinDays(rng, createdDaysAgo);
    const lastTransactionDate = randomIsoDateWithinDays(rng, 180);

    return {
      id: `vnd-${pad(index + 1, 4)}`,
      vendorCode: `VEN-${pad(index + 1, 4)}`,
      name,
      category,
      contactPerson: `${contactFirst} ${contactLast}`,
      email: `${contactFirst.toLowerCase()}.${contactLast.toLowerCase()}@${name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "")}.com`,
      phone: `+91 ${randomInt(rng, 70000, 99999)}${randomInt(rng, 10000, 99999)}`,
      city,
      state,
      country: "India",
      rating,
      status,
      gstNumber: randomGstNumber(rng, STATE_GST_CODES[state] ?? "27"),
      panNumber: randomPanNumber(rng),
      bankDetails: {
        accountHolderName: name,
        accountNumber: String(randomInt(rng, 100000000000, 999999999999)),
        ifscCode: `${pick(rng, BANKS).slice(0, 4).toUpperCase().replace(/[^A-Z]/g, "X")}0${randomInt(rng, 100000, 999999)}`,
        bankName: pick(rng, BANKS),
        branch: city,
      },
      paymentTerms: pick(rng, PAYMENT_TERMS),
      certifications: pickMultiple(rng, CERTIFICATIONS, randomInt(rng, 1, 3)),
      lastTransactionDate,
      totalPurchaseValue: randomInt(rng, 150_000, 48_000_000),
      createdAt,
      updatedAt: lastTransactionDate,
    } satisfies Vendor;
  });
}

export const VENDORS: Vendor[] = generateVendors();

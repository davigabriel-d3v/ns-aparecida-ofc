// Phase 0 Security Test Specification for Firestore Rules
// Verifies that all "Dirty Dozen" adversarial payloads are rejected with PERMISSION_DENIED.

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: "get" | "list" | "create" | "update" | "delete";
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: "PERMISSION_DENIED";
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: "Unauthenticated product create",
    collection: "products/p1",
    operation: "create",
    auth: null,
    payload: { name: "Fake", category: "construcao" },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 2,
    name: "Non-admin product shadow field",
    collection: "products/p1",
    operation: "create",
    auth: { uid: "user1", email: "user@example.com", email_verified: true },
    payload: { name: "Fake", isAdmin: true },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 3,
    name: "Unverified admin email spoof",
    collection: "settings/lia",
    operation: "update",
    auth: { uid: "spoofer", email: "davigabriel.d3v@gmail.com", email_verified: false },
    payload: { name: "Hacked" },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 4,
    name: "PII quote scraping via list",
    collection: "quotes",
    operation: "list",
    auth: { uid: "user1", email: "user@example.com", email_verified: true },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 5,
    name: "Quote status shortcutting on create",
    collection: "quotes/q1",
    operation: "create",
    auth: null,
    payload: {
      clientName: "Attacker",
      clientPhone: "11999999999",
      clientAddress: "",
      itemsText: "Cimento",
      items: [],
      totalEstimate: 10,
      source: "quick_form",
      status: "completed",
    },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 6,
    name: "Quote timestamp forgery",
    collection: "quotes/q1",
    operation: "create",
    auth: null,
    payload: {
      clientName: "Attacker",
      clientPhone: "11999999999",
      clientAddress: "",
      itemsText: "Cimento",
      items: [],
      totalEstimate: 10,
      source: "quick_form",
      status: "pending",
      createdAt: "2020-01-01T00:00:00Z",
    },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 7,
    name: "Quote ghost field injection",
    collection: "quotes/q1",
    operation: "create",
    auth: null,
    payload: {
      clientName: "Attacker",
      clientPhone: "11999999999",
      clientAddress: "",
      itemsText: "Cimento",
      items: [],
      totalEstimate: 10,
      source: "quick_form",
      status: "pending",
      ghostField: true,
    },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 8,
    name: "Message PII read by non-admin",
    collection: "messages/m1",
    operation: "get",
    auth: { uid: "user1", email: "user@example.com", email_verified: true },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 9,
    name: "Newsletter invalid email poisoning",
    collection: "newsletter/n1",
    operation: "create",
    auth: null,
    payload: { email: "invalid-email" },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 10,
    name: "ID poisoning attack",
    collection: `products/${"a!".repeat(100)}`,
    operation: "create",
    auth: { uid: "admin1", email: "davigabriel.d3v@gmail.com", email_verified: true },
    payload: { name: "Test" },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 11,
    name: "Admin self-escalation",
    collection: "admins/attackerUid",
    operation: "create",
    auth: { uid: "attackerUid", email: "attacker@example.com", email_verified: true },
    payload: { email: "attacker@example.com", name: "Attacker" },
    expected: "PERMISSION_DENIED",
  },
  {
    id: 12,
    name: "Product createdAt immutability violation",
    collection: "products/p1",
    operation: "update",
    auth: { uid: "admin1", email: "davigabriel.d3v@gmail.com", email_verified: true },
    payload: { createdAt: "2020-01-01T00:00:00Z" },
    expected: "PERMISSION_DENIED",
  },
];

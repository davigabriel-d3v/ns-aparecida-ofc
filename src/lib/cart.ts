export interface CartBudgetItem {
  id: string;
  name: string;
  category: string;
  priceNum: number;
  priceStr: string;
  quantity: number;
}

const CART_STORAGE_KEY = "ns_budget_cart";
export const CART_UPDATED_EVENT = "ns-budget-cart-updated";

export function getBudgetCart(): CartBudgetItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartBudgetItem =>
        item != null &&
        typeof item === "object" &&
        typeof (item as CartBudgetItem).id === "string" &&
        typeof (item as CartBudgetItem).name === "string" &&
        typeof (item as CartBudgetItem).quantity === "number",
    );
  } catch {
    return [];
  }
}

export function saveBudgetCart(items: CartBudgetItem[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT));
}

export function addItemToBudgetCart(
  item: Omit<CartBudgetItem, "quantity">,
  qty = 1,
): CartBudgetItem[] {
  const current = getBudgetCart();
  const existing = current.find((i) => i.id === item.id || i.name === item.name);
  let next: CartBudgetItem[];
  if (existing) {
    next = current.map((i) => (i.id === existing.id ? { ...i, quantity: i.quantity + qty } : i));
  } else {
    next = [...current, { ...item, quantity: qty }];
  }
  saveBudgetCart(next);
  return next;
}

export function clearBudgetCart(): void {
  saveBudgetCart([]);
}

export function getBudgetCartCount(): number {
  return getBudgetCart().reduce((sum, item) => sum + item.quantity, 0);
}

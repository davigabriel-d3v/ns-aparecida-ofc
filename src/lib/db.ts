import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  type Timestamp,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import {
  DEFAULT_BIO,
  DEFAULT_CONTACT_CARD,
  DEFAULT_LIA,
  DEFAULT_PRODUCTS,
  DEFAULT_TESTIMONIALS,
  type BioButtonStyle,
  type BioConfig,
  type BioDividerSpacing,
  type BioDividerStyle,
  type BioLinkItem,
  type LiaConfig,
  type Product,
  type Testimonial,
} from "@/lib/store";
import {
  extractSafeGoogleMapsEmbedUrl,
  sanitizeCardImageSrc,
  sanitizeIconImageSrc,
} from "@/lib/bio-media";

export type ProductCategory = string;

export interface ProductCategoryRecord {
  id: string;
  name: string;
}

const DEFAULT_PRODUCT_CATEGORIES: ProductCategoryRecord[] = [
  { id: "construcao", name: "Materiais de Construção" },
  { id: "ferramentas", name: "Ferramentas" },
  { id: "eletrica", name: "Elétrica" },
  { id: "hidraulica", name: "Hidráulica" },
  { id: "tintas", name: "Tintas" },
  { id: "utilidades", name: "Utilidades" },
];

export interface CatalogSettings {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroBadge: string;
  heroButtonLabel: string;
  promoCards: { title: string; description: string; image: string; category: string }[];
}

const DEFAULT_CATALOG_PROMO_CARD = {
  title: "Materiais para construir",
  description: "Do básico ao acabamento",
  image:
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80",
  category: "construcao",
};

export const DEFAULT_CATALOG_SETTINGS: CatalogSettings = {
  heroTitle: "Sua obra começa aqui.",
  heroSubtitle:
    "Encontre materiais, ferramentas e soluções para construir, reformar e transformar. Conte com a NS Aparecida em cada etapa.",
  heroImage:
    "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=2000&q=85",
  heroBadge: "Tudo para sua obra",
  heroButtonLabel: "Explorar produtos",
  promoCards: [
    {
      title: "Materiais para construir",
      description: "Do básico ao acabamento",
      image:
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80",
      category: "construcao",
    },
    {
      title: "Ferramentas para todo projeto",
      description: "Equipamentos para fazer acontecer",
      image:
        "https://images.unsplash.com/photo-1581147036324-c1c89c2c8b5c?auto=format&fit=crop&w=900&q=80",
      category: "ferramentas",
    },
    {
      title: "Acabamento e renovação",
      description: "Detalhes que transformam ambientes",
      image:
        "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80",
      category: "tintas",
    },
  ],
};

export interface BannerRecord {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  buttonLabel: string;
  buttonUrl: string;
  active: boolean;
  order: number;
}

export type BannerInput = Omit<BannerRecord, "id">;

function normalizeBanner(id: string, data: Record<string, unknown>): BannerRecord {
  return {
    id,
    title: clampStr(data["title"], 120, ""),
    subtitle: clampStr(data["subtitle"], 300, ""),
    image: clampStr(data["image"], 150000, ""),
    buttonLabel: clampStr(data["buttonLabel"], 60, ""),
    buttonUrl: clampStr(data["buttonUrl"], 1000, ""),
    active: data["active"] !== false,
    order: typeof data["order"] === "number" ? data["order"] : 0,
  };
}

export async function fetchBanners(): Promise<BannerRecord[]> {
  try {
    const snap = await getDocs(collection(db, "banners"));
    if (snap.empty) return [];
    return snap.docs
      .map((item) => normalizeBanner(item.id, item.data()))
      .sort((a, b) => a.order - b.order);
  } catch {
    return [];
  }
}

export function subscribeBanners(
  onChange: (banners: BannerRecord[]) => void,
  onError?: (error: Error) => void,
): () => void {
  return onSnapshot(
    collection(db, "banners"),
    (snap) => {
      const items = snap.docs
        .map((item) => normalizeBanner(item.id, item.data()))
        .sort((a, b) => a.order - b.order);
      onChange(items);
    },
    (error) =>
      onError?.(
        error instanceof Error ? error : new Error("Não foi possível carregar os banners."),
      ),
  );
}

export async function createBannerInDb(input: BannerInput): Promise<string> {
  const id = crypto.randomUUID();
  const path = `banners/${id}`;
  try {
    await setDoc(doc(db, "banners", id), {
      title: clampStr(input.title, 120, ""),
      subtitle: clampStr(input.subtitle, 300, ""),
      image: clampStr(input.image, 150000, ""),
      buttonLabel: clampStr(input.buttonLabel, 60, ""),
      buttonUrl: clampStr(input.buttonUrl, 1000, ""),
      active: input.active,
      order: input.order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateBannerInDb(id: string, input: BannerInput): Promise<void> {
  const path = `banners/${id}`;
  try {
    await updateDoc(doc(db, "banners", id), {
      title: clampStr(input.title, 120, ""),
      subtitle: clampStr(input.subtitle, 300, ""),
      image: clampStr(input.image, 150000, ""),
      buttonLabel: clampStr(input.buttonLabel, 60, ""),
      buttonUrl: clampStr(input.buttonUrl, 1000, ""),
      active: input.active,
      order: input.order,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBannerInDb(id: string): Promise<void> {
  const path = `banners/${id}`;
  try {
    await deleteDoc(doc(db, "banners", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface DbProduct {
  id: string;
  name: string;
  category: ProductCategory;
  price: string;
  priceNum: number;
  oldPrice: string;
  badge: string;
  image: string;
  desc: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface QuoteItemPayload {
  id: string;
  name: string;
  category: string;
  priceNum: number;
  priceStr: string;
  quantity: number;
}

export type QuoteStatus = "pending" | "contacted" | "completed" | "cancelled";
export type MessageStatus = "unread" | "read" | "replied";

export interface QuoteRecord {
  id: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  itemsText: string;
  items: QuoteItemPayload[];
  totalEstimate: number;
  source: "quick_form" | "budget_builder";
  status: QuoteStatus;
  createdAtMs: number;
}

export interface MessageRecord {
  id: string;
  name: string;
  contact: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAtMs: number;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  createdAtMs: number;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clampStr(val: unknown, maxLen: number, fallback = ""): string {
  const s = typeof val === "string" ? val.trim() : fallback;
  return s.slice(0, maxLen);
}

export function parsePriceToNumber(priceStr: string): number {
  const cleaned = priceStr
    .replace(/R\$/gi, "")
    .replace(/\s+/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.min(1000000, Math.round(parsed * 100) / 100);
}

export function formatNumberToBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace(".", ",")}`;
}

function makeDocId(prefix: string): string {
  const raw =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${raw}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
}

function timestampToMs(ts: unknown): number {
  if (
    ts &&
    typeof ts === "object" &&
    "toMillis" in ts &&
    typeof (ts as Timestamp).toMillis === "function"
  ) {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

function normalizeCategory(cat: unknown): ProductCategory {
  return typeof cat === "string" && cat.trim() ? cat.trim().slice(0, 80) : "construcao";
}

function categoryIdFromName(name: string): string {
  const id = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return id || makeDocId("categoria");
}

export async function fetchProductCategories(): Promise<ProductCategoryRecord[]> {
  const path = "productCategories";
  try {
    const snap = await getDocs(query(collection(db, path), orderBy("name", "asc"), limit(100)));
    const stored = snap.docs
      .map((d) => ({ id: d.id, name: clampStr(d.data()["name"], 80, d.id) }))
      .filter((c) => c.name);
    const byId = new Map(DEFAULT_PRODUCT_CATEGORIES.map((c) => [c.id, c]));
    stored.forEach((c) => byId.set(c.id, c));
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProductCategoryInDb(nameInput: string): Promise<string> {
  const name = clampStr(nameInput, 80);
  if (!name) throw new Error("Informe o nome da categoria.");
  const id = categoryIdFromName(name);
  if (DEFAULT_PRODUCT_CATEGORIES.some((c) => c.id === id))
    throw new Error("Essa categoria já existe.");
  const path = `productCategories/${id}`;
  try {
    const ref = doc(db, "productCategories", id);
    if ((await getDoc(ref)).exists()) throw new Error("Já existe uma categoria com esse nome.");
    await setDoc(ref, { name, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteProductCategoryInDb(idInput: string): Promise<void> {
  const id = idInput.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  if (DEFAULT_PRODUCT_CATEGORIES.some((c) => c.id === id))
    throw new Error("As categorias padrão não podem ser excluídas.");
  const path = `productCategories/${id}`;
  try {
    await deleteDoc(doc(db, "productCategories", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function defaultProductsAsDb(): DbProduct[] {
  return DEFAULT_PRODUCTS.map((p) => ({
    id: `default_${p.id}`,
    name: p.name,
    category: normalizeCategory(p.category),
    price: p.price,
    priceNum: parsePriceToNumber(p.price),
    oldPrice: p.oldPrice,
    badge: p.badge,
    image: p.image,
    desc: p.desc,
  }));
}

export async function fetchProducts(): Promise<DbProduct[]> {
  const path = "products";
  try {
    // Do not order/limit in Firestore: legacy product documents may not have createdAt.
    const snap = await getDocs(collection(db, path));
    return snap.docs
      .map((d) => {
        const data = d.data();
        const price = clampStr(data["price"], 40, "R$ 0,00");
        return {
          id: d.id,
          name: clampStr(data["name"], 150, "Produto"),
          category: normalizeCategory(data["category"]),
          price,
          priceNum:
            typeof data["priceNum"] === "number" ? data["priceNum"] : parsePriceToNumber(price),
          oldPrice: clampStr(data["oldPrice"], 40, ""),
          badge: clampStr(data["badge"], 40, ""),
          image: clampStr(data["image"], 150000, "/uploads/download.png"),
          desc: clampStr(data["desc"], 1000, ""),
          createdAt: (data["createdAt"] as Timestamp | undefined) ?? null,
        };
      })
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeProducts(
  onChange: (products: DbProduct[]) => void,
  onError?: (error: Error) => void,
): () => void {
  const path = "products";
  // Read all product docs so older entries without createdAt are not silently omitted.
  const q = query(collection(db, path));
  return onSnapshot(
    q,
    (snap) => {
      const products = snap.docs
        .map((d) => {
          const data = d.data();
          const price = clampStr(data["price"], 40, "R$ 0,00");
          return {
            id: d.id,
            name: clampStr(data["name"], 150, "Produto"),
            category: normalizeCategory(data["category"]),
            price,
            priceNum:
              typeof data["priceNum"] === "number" ? data["priceNum"] : parsePriceToNumber(price),
            oldPrice: clampStr(data["oldPrice"], 40, ""),
            badge: clampStr(data["badge"], 40, ""),
            image: clampStr(data["image"], 150000, "/uploads/download.png"),
            desc: clampStr(data["desc"], 1000, ""),
            createdAt: (data["createdAt"] as Timestamp | undefined) ?? null,
          };
        })
        .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
      onChange(products);
    },
    (error) => {
      onError?.(
        error instanceof Error
          ? error
          : new Error("Não foi possível carregar os produtos cadastrados."),
      );
    },
  );
}

export async function createProductInDb(input: {
  name: string;
  category: string;
  price: string;
  oldPrice: string;
  badge: string;
  image?: string;
  desc: string;
}): Promise<string> {
  const id = makeDocId("prod");
  const path = `products/${id}`;
  const priceStr = clampStr(input.price, 40, "R$ 0,00") || "R$ 0,00";
  const payload = {
    name: clampStr(input.name, 150, "Produto") || "Produto",
    category: normalizeCategory(input.category),
    price: priceStr,
    priceNum: parsePriceToNumber(priceStr),
    oldPrice: clampStr(input.oldPrice, 40, ""),
    badge: clampStr(input.badge, 40, "Novo"),
    image: clampStr(input.image, 150000, "/uploads/download.png") || "/uploads/download.png",
    desc: clampStr(input.desc, 1000, ""),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "products", id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProductInDb(
  id: string,
  input: {
    name: string;
    category: string;
    price: string;
    oldPrice: string;
    badge: string;
    image?: string;
    desc: string;
  },
): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `products/${safeId}`;
  const priceStr = clampStr(input.price, 40, "R$ 0,00") || "R$ 0,00";
  const payload = {
    name: clampStr(input.name, 150, "Produto") || "Produto",
    category: normalizeCategory(input.category),
    price: priceStr,
    priceNum: parsePriceToNumber(priceStr),
    oldPrice: clampStr(input.oldPrice, 40, ""),
    badge: clampStr(input.badge, 40, "Oferta"),
    image: clampStr(input.image, 150000, "/uploads/download.png") || "/uploads/download.png",
    desc: clampStr(input.desc, 1000, ""),
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, "products", safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductInDb(id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `products/${safeId}`;
  try {
    await deleteDoc(doc(db, "products", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultProductsInDb(): Promise<void> {
  for (const prod of DEFAULT_PRODUCTS) {
    const id = `seed_${prod.id}`;
    const path = `products/${id}`;
    try {
      const existingSnap = await getDoc(doc(db, "products", id));
      if (!existingSnap.exists()) {
        await setDoc(doc(db, "products", id), {
          name: clampStr(prod.name, 150),
          category: normalizeCategory(prod.category),
          price: clampStr(prod.price, 40),
          priceNum: parsePriceToNumber(prod.price),
          oldPrice: clampStr(prod.oldPrice, 40),
          badge: clampStr(prod.badge, 40),
          image: clampStr(prod.image, 150000),
          desc: clampStr(prod.desc, 1000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export async function fetchLiaSettings(): Promise<LiaConfig> {
  const path = "settings/lia";
  try {
    const snap = await getDoc(doc(db, "settings", "lia"));
    if (!snap.exists()) return DEFAULT_LIA;
    const data = snap.data();
    const rawQuickPrompts = data["quickPrompts"];
    const rawCustomQA = data["customQA"];
    return {
      name: clampStr(data["name"], 60, DEFAULT_LIA.name) || DEFAULT_LIA.name,
      greeting: clampStr(data["greeting"], 600, DEFAULT_LIA.greeting) || DEFAULT_LIA.greeting,
      subtitle: clampStr(data["subtitle"], 120, DEFAULT_LIA.subtitle) || DEFAULT_LIA.subtitle,
      companyKnowledge:
        typeof data["companyKnowledge"] === "string"
          ? clampStr(data["companyKnowledge"], 4000)
          : (DEFAULT_LIA.companyKnowledge ?? ""),
      quickPrompts: Array.isArray(rawQuickPrompts)
        ? rawQuickPrompts.filter((p): p is string => typeof p === "string").slice(0, 12)
        : DEFAULT_LIA.quickPrompts,
      customQA: Array.isArray(rawCustomQA)
        ? rawCustomQA
            .filter(
              (qa): qa is { keyword: string; response: string } =>
                qa != null && typeof qa.keyword === "string" && typeof qa.response === "string",
            )
            .slice(0, 50)
        : DEFAULT_LIA.customQA,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveLiaSettingsInDb(config: LiaConfig): Promise<void> {
  const path = "settings/lia";
  const payload = {
    name: clampStr(config.name, 60, "Lia") || "Lia",
    greeting: clampStr(config.greeting, 600, DEFAULT_LIA.greeting) || DEFAULT_LIA.greeting,
    subtitle: clampStr(config.subtitle, 120, DEFAULT_LIA.subtitle) || DEFAULT_LIA.subtitle,
    companyKnowledge: clampStr(config.companyKnowledge, 4000),
    quickPrompts: config.quickPrompts
      .map((p) => clampStr(p, 120))
      .filter((p) => p.length > 0)
      .slice(0, 12),
    customQA: config.customQA
      .map((qa) => ({
        keyword: clampStr(qa.keyword, 100),
        response: clampStr(qa.response, 1000),
      }))
      .filter((qa) => qa.keyword.length > 0 || qa.response.length > 0)
      .slice(0, 50),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "settings", "lia"), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

const VALID_BIO_BUTTON_STYLES: readonly BioButtonStyle[] = [
  "card",
  "pill",
  "outline",
  "soft",
  "hard",
  "feature",
];

function normalizeBioButtonStyle(val: unknown): BioButtonStyle {
  if (typeof val === "string" && VALID_BIO_BUTTON_STYLES.includes(val as BioButtonStyle)) {
    return val as BioButtonStyle;
  }
  return "card";
}

function normalizeOptionalBioButtonStyle(val: unknown): BioButtonStyle | undefined {
  if (typeof val === "string" && VALID_BIO_BUTTON_STYLES.includes(val as BioButtonStyle)) {
    return val as BioButtonStyle;
  }
  return undefined;
}

function normalizeDividerStyle(val: unknown): BioDividerStyle {
  if (val === "solid" || val === "dashed" || val === "space") return val;
  return "solid";
}

function normalizeDividerSpacing(val: unknown): BioDividerSpacing {
  if (val === "sm" || val === "md" || val === "lg") return val;
  return "md";
}

export async function fetchBioSettings(): Promise<BioConfig> {
  const path = "settings/bio";
  try {
    const snap = await getDoc(doc(db, "settings", "bio"));
    if (!snap.exists()) return DEFAULT_BIO;
    const data = snap.data();
    const rawLinks = data["links"];
    return {
      title: clampStr(data["title"], 100, DEFAULT_BIO.title) || DEFAULT_BIO.title,
      subtitle: clampStr(data["subtitle"], 300, DEFAULT_BIO.subtitle) || DEFAULT_BIO.subtitle,
      avatar: clampStr(data["avatar"], 500, DEFAULT_BIO.avatar) || DEFAULT_BIO.avatar,
      buttonStyle: normalizeBioButtonStyle(data["buttonStyle"]),
      links: Array.isArray(rawLinks)
        ? rawLinks
            .filter(
              (lnk): lnk is Record<string, unknown> =>
                lnk != null &&
                typeof lnk === "object" &&
                typeof (lnk as Record<string, unknown>)["id"] === "string" &&
                typeof (lnk as Record<string, unknown>)["label"] === "string" &&
                typeof (lnk as Record<string, unknown>)["url"] === "string" &&
                typeof (lnk as Record<string, unknown>)["icon"] === "string",
            )
            .slice(0, 30)
            .map((lnk): BioLinkItem => {
              const isDivider = lnk["type"] === "divider";
              if (isDivider) {
                return {
                  id: clampStr(lnk["id"], 64),
                  type: "divider",
                  label: clampStr(lnk["label"], 120, ""),
                  url: "#divider",
                  icon: "Minus",
                  highlight: false,
                  dividerStyle: normalizeDividerStyle(lnk["dividerStyle"]),
                  dividerSpacing: normalizeDividerSpacing(lnk["dividerSpacing"]),
                };
              }
              const linkStyle = normalizeOptionalBioButtonStyle(lnk["style"]);
              const linkDesc = clampStr(lnk["description"], 200, "");
              const safeIconImage = sanitizeIconImageSrc(lnk["iconImage"]);
              const safeMapUrl = extractSafeGoogleMapsEmbedUrl(lnk["cardMapUrl"]);
              const safeImage = safeMapUrl ? null : sanitizeCardImageSrc(lnk["cardImage"]);
              return {
                id: clampStr(lnk["id"], 64),
                label: clampStr(lnk["label"], 120),
                url: clampStr(lnk["url"], 500),
                icon: clampStr(lnk["icon"], 40),
                highlight: Boolean(lnk["highlight"]),
                ...(linkStyle ? { style: linkStyle } : {}),
                ...(linkDesc ? { description: linkDesc } : {}),
                ...(safeIconImage ? { iconImage: safeIconImage } : {}),
                ...(safeMapUrl
                  ? { cardMapUrl: safeMapUrl }
                  : safeImage
                    ? { cardImage: safeImage }
                    : {}),
              };
            })
        : DEFAULT_BIO.links,
      contactCard: (() => {
        const rawCC = data["contactCard"];
        if (rawCC != null && typeof rawCC === "object") {
          const cc = rawCC as Record<string, unknown>;
          return {
            title:
              clampStr(cc["title"], 100, DEFAULT_CONTACT_CARD.title) || DEFAULT_CONTACT_CARD.title,
            phoneLine:
              clampStr(cc["phoneLine"], 100, DEFAULT_CONTACT_CARD.phoneLine) ||
              DEFAULT_CONTACT_CARD.phoneLine,
            hoursLine:
              clampStr(cc["hoursLine"], 150, DEFAULT_CONTACT_CARD.hoursLine) ||
              DEFAULT_CONTACT_CARD.hoursLine,
            enabled:
              typeof cc["enabled"] === "boolean" ? cc["enabled"] : DEFAULT_CONTACT_CARD.enabled,
          };
        }
        return DEFAULT_CONTACT_CARD;
      })(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveBioSettingsInDb(config: BioConfig): Promise<void> {
  const path = "settings/bio";
  const payload = {
    title: clampStr(config.title, 100, DEFAULT_BIO.title) || DEFAULT_BIO.title,
    subtitle: clampStr(config.subtitle, 300, DEFAULT_BIO.subtitle) || DEFAULT_BIO.subtitle,
    avatar: clampStr(config.avatar, 500, DEFAULT_BIO.avatar) || DEFAULT_BIO.avatar,
    buttonStyle: normalizeBioButtonStyle(config.buttonStyle),
    links: config.links.slice(0, 30).map((lnk, idx) => {
      if (lnk.type === "divider") {
        return {
          id: clampStr(lnk.id || String(idx + 1), 64) || String(idx + 1),
          type: "divider" as const,
          label: clampStr(lnk.label, 120, ""),
          url: "#divider",
          icon: "Minus",
          highlight: false,
          dividerStyle: normalizeDividerStyle(lnk.dividerStyle),
          dividerSpacing: normalizeDividerSpacing(lnk.dividerSpacing),
        };
      }
      const linkStyle = normalizeOptionalBioButtonStyle(lnk.style);
      const linkDesc = clampStr(lnk.description, 200, "");
      const safeIconImage = sanitizeIconImageSrc(lnk.iconImage);
      const safeMapUrl = extractSafeGoogleMapsEmbedUrl(lnk.cardMapUrl);
      const safeImage = safeMapUrl ? null : sanitizeCardImageSrc(lnk.cardImage);
      return {
        id: clampStr(lnk.id || String(idx + 1), 64) || String(idx + 1),
        label: clampStr(lnk.label, 120, "Link") || "Link",
        url: clampStr(lnk.url, 500, "/") || "/",
        icon: clampStr(lnk.icon, 40, "ExternalLink") || "ExternalLink",
        highlight: Boolean(lnk.highlight),
        ...(linkStyle ? { style: linkStyle } : {}),
        ...(linkDesc ? { description: linkDesc } : {}),
        ...(safeIconImage ? { iconImage: safeIconImage } : {}),
        ...(safeMapUrl ? { cardMapUrl: safeMapUrl } : safeImage ? { cardImage: safeImage } : {}),
      };
    }),
    contactCard: {
      title:
        clampStr(config.contactCard?.title, 100, DEFAULT_CONTACT_CARD.title) ||
        DEFAULT_CONTACT_CARD.title,
      phoneLine:
        clampStr(config.contactCard?.phoneLine, 100, DEFAULT_CONTACT_CARD.phoneLine) ||
        DEFAULT_CONTACT_CARD.phoneLine,
      hoursLine:
        clampStr(config.contactCard?.hoursLine, 150, DEFAULT_CONTACT_CARD.hoursLine) ||
        DEFAULT_CONTACT_CARD.hoursLine,
      enabled: config.contactCard?.enabled !== false,
    },
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "settings", "bio"), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface FooterSettings {
  address: string;
  hours: string;
  email: string;
  phone: string;
  whatsappPhone: string;
  topBarText1: string;
  topBarText2: string;
  topBarLinkLabel: string;
}
export const DEFAULT_FOOTER_SETTINGS: FooterSettings = {
  address: "Av. Principal, 1000 - Centro - São Paulo / SP",
  hours: "Seg a Sex: 07:30 - 18:00 · Sáb: 08:00 - 14:00",
  email: "contato@nsaparecidahomecenter.com.br",
  phone: "(11) 99999-9999",
  whatsappPhone: "",
  topBarText1: "Entrega rápida em toda a região para compras acima de R$ 300",
  topBarText2: "Parcele suas compras em até 10x sem juros no cartão",
  topBarLinkLabel: "Fale Conosco",
};

export async function fetchCatalogSettings(): Promise<CatalogSettings> {
  const path = "settings/catalog";
  try {
    const snap = await getDoc(doc(db, "settings", "catalog"));
    if (!snap.exists()) return DEFAULT_CATALOG_SETTINGS;
    const data = snap.data();
    const cards = Array.isArray(data["promoCards"]) ? data["promoCards"] : [];
    return {
      heroTitle: clampStr(data["heroTitle"], 120, DEFAULT_CATALOG_SETTINGS.heroTitle),
      heroSubtitle: clampStr(data["heroSubtitle"], 500, DEFAULT_CATALOG_SETTINGS.heroSubtitle),
      heroImage: clampStr(data["heroImage"], 150000, DEFAULT_CATALOG_SETTINGS.heroImage),
      heroBadge: clampStr(data["heroBadge"], 80, DEFAULT_CATALOG_SETTINGS.heroBadge),
      heroButtonLabel: clampStr(
        data["heroButtonLabel"],
        60,
        DEFAULT_CATALOG_SETTINGS.heroButtonLabel,
      ),
      promoCards: [0, 1, 2].map((index) => {
        const card =
          cards[index] && typeof cards[index] === "object"
            ? (cards[index] as Record<string, unknown>)
            : {};
        const fallback = DEFAULT_CATALOG_SETTINGS.promoCards[index] ?? DEFAULT_CATALOG_PROMO_CARD;
        return {
          title: clampStr(card["title"], 80, fallback.title),
          description: clampStr(card["description"], 140, fallback.description),
          image: clampStr(card["image"], 150000, fallback.image),
          category: clampStr(card["category"], 80, fallback.category),
        };
      }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeCatalogSettings(
  onChange: (settings: CatalogSettings) => void,
  onError?: (error: Error) => void,
): () => void {
  return onSnapshot(
    doc(db, "settings", "catalog"),
    (snap) => {
      if (!snap.exists()) {
        onChange(DEFAULT_CATALOG_SETTINGS);
        return;
      }
      const data = snap.data();
      const cards = Array.isArray(data["promoCards"]) ? data["promoCards"] : [];
      onChange({
        heroTitle: clampStr(data["heroTitle"], 120, DEFAULT_CATALOG_SETTINGS.heroTitle),
        heroSubtitle: clampStr(data["heroSubtitle"], 500, DEFAULT_CATALOG_SETTINGS.heroSubtitle),
        heroImage: clampStr(data["heroImage"], 150000, DEFAULT_CATALOG_SETTINGS.heroImage),
        heroBadge: clampStr(data["heroBadge"], 80, DEFAULT_CATALOG_SETTINGS.heroBadge),
        heroButtonLabel: clampStr(
          data["heroButtonLabel"],
          60,
          DEFAULT_CATALOG_SETTINGS.heroButtonLabel,
        ),
        promoCards: [0, 1, 2].map((index) => {
          const card =
            cards[index] && typeof cards[index] === "object"
              ? (cards[index] as Record<string, unknown>)
              : {};
          const fallback = DEFAULT_CATALOG_SETTINGS.promoCards[index] ?? DEFAULT_CATALOG_PROMO_CARD;
          return {
            title: clampStr(card["title"], 80, fallback.title),
            description: clampStr(card["description"], 140, fallback.description),
            image: clampStr(card["image"], 150000, fallback.image),
            category: clampStr(card["category"], 80, fallback.category),
          };
        }),
      });
    },
    (error) =>
      onError?.(
        error instanceof Error
          ? error
          : new Error("Não foi possível carregar os banners do catálogo."),
      ),
  );
}

export async function saveCatalogSettingsInDb(settings: CatalogSettings): Promise<void> {
  const path = "settings/catalog";
  const payload = {
    heroTitle: clampStr(settings.heroTitle, 120, DEFAULT_CATALOG_SETTINGS.heroTitle),
    heroSubtitle: clampStr(settings.heroSubtitle, 500, DEFAULT_CATALOG_SETTINGS.heroSubtitle),
    heroImage: clampStr(settings.heroImage, 150000, DEFAULT_CATALOG_SETTINGS.heroImage),
    heroBadge: clampStr(settings.heroBadge, 80, DEFAULT_CATALOG_SETTINGS.heroBadge),
    heroButtonLabel: clampStr(
      settings.heroButtonLabel,
      60,
      DEFAULT_CATALOG_SETTINGS.heroButtonLabel,
    ),
    promoCards: settings.promoCards.slice(0, 3).map((card, index) => ({
      title: clampStr(
        card.title,
        80,
        (DEFAULT_CATALOG_SETTINGS.promoCards[index] ?? DEFAULT_CATALOG_PROMO_CARD).title,
      ),
      description: clampStr(
        card.description,
        140,
        (DEFAULT_CATALOG_SETTINGS.promoCards[index] ?? DEFAULT_CATALOG_PROMO_CARD).description,
      ),
      image: clampStr(
        card.image,
        150000,
        (DEFAULT_CATALOG_SETTINGS.promoCards[index] ?? DEFAULT_CATALOG_PROMO_CARD).image,
      ),
      category: clampStr(
        card.category,
        80,
        (DEFAULT_CATALOG_SETTINGS.promoCards[index] ?? DEFAULT_CATALOG_PROMO_CARD).category,
      ),
    })),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "settings", "catalog"), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchFooterSettings(): Promise<FooterSettings> {
  const path = "settings/footer";
  try {
    const snap = await getDoc(doc(db, "settings", "footer"));
    if (!snap.exists()) return DEFAULT_FOOTER_SETTINGS;
    const data = snap.data();
    return {
      address:
        clampStr(data["address"], 250, DEFAULT_FOOTER_SETTINGS.address) ||
        DEFAULT_FOOTER_SETTINGS.address,
      hours:
        clampStr(data["hours"], 180, DEFAULT_FOOTER_SETTINGS.hours) ||
        DEFAULT_FOOTER_SETTINGS.hours,
      email:
        clampStr(data["email"], 160, DEFAULT_FOOTER_SETTINGS.email) ||
        DEFAULT_FOOTER_SETTINGS.email,
      phone:
        clampStr(data["phone"], 60, DEFAULT_FOOTER_SETTINGS.phone) || DEFAULT_FOOTER_SETTINGS.phone,
      whatsappPhone: clampStr(data["whatsappPhone"], 30, ""),
      topBarText1:
        typeof data["topBarText1"] === "string"
          ? clampStr(data["topBarText1"], 160, DEFAULT_FOOTER_SETTINGS.topBarText1)
          : DEFAULT_FOOTER_SETTINGS.topBarText1,
      topBarText2:
        typeof data["topBarText2"] === "string"
          ? clampStr(data["topBarText2"], 160, DEFAULT_FOOTER_SETTINGS.topBarText2)
          : DEFAULT_FOOTER_SETTINGS.topBarText2,
      topBarLinkLabel:
        typeof data["topBarLinkLabel"] === "string"
          ? clampStr(data["topBarLinkLabel"], 60, DEFAULT_FOOTER_SETTINGS.topBarLinkLabel)
          : DEFAULT_FOOTER_SETTINGS.topBarLinkLabel,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveFooterSettingsInDb(settings: FooterSettings): Promise<void> {
  const path = "settings/footer";
  const payload = {
    address: clampStr(settings.address, 250, DEFAULT_FOOTER_SETTINGS.address),
    hours: clampStr(settings.hours, 180, DEFAULT_FOOTER_SETTINGS.hours),
    email: clampStr(settings.email, 160, DEFAULT_FOOTER_SETTINGS.email),
    phone: clampStr(settings.phone, 60, DEFAULT_FOOTER_SETTINGS.phone),
    whatsappPhone: clampStr(settings.whatsappPhone, 30, ""),
    topBarText1: clampStr(settings.topBarText1, 160, ""),
    topBarText2: clampStr(settings.topBarText2, 160, ""),
    topBarLinkLabel: clampStr(settings.topBarLinkLabel, 60, ""),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "settings", "footer"), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createQuoteRequest(input: {
  clientName: string;
  clientPhone: string;
  clientAddress?: string;
  itemsText: string;
  items?: QuoteItemPayload[];
  totalEstimate?: number;
  source: "quick_form" | "budget_builder";
}): Promise<string> {
  const id = makeDocId("quote");
  const path = `quotes/${id}`;
  const cleanItems = (input.items ?? []).slice(0, 100).map((item) => ({
    id: clampStr(String(item.id), 128, "item") || "item",
    name: clampStr(item.name, 150, "Item") || "Item",
    category: clampStr(item.category, 60, "Geral") || "Geral",
    priceNum: Number.isFinite(item.priceNum) && item.priceNum >= 0 ? item.priceNum : 0,
    priceStr: clampStr(item.priceStr, 40, "Sob Consulta") || "Sob Consulta",
    quantity: Math.max(1, Math.min(100000, Math.floor(item.quantity || 1))),
  }));
  const total =
    typeof input.totalEstimate === "number" &&
    Number.isFinite(input.totalEstimate) &&
    input.totalEstimate >= 0
      ? Math.round(input.totalEstimate * 100) / 100
      : 0;

  const payload = {
    clientName: clampStr(input.clientName, 120, "Cliente") || "Cliente",
    clientPhone: clampStr(input.clientPhone, 40, "Não informado") || "Não informado",
    clientAddress: clampStr(input.clientAddress, 250, ""),
    itemsText:
      clampStr(input.itemsText, 4000, "Solicitação de orçamento") || "Solicitação de orçamento",
    items: cleanItems,
    totalEstimate: total,
    source: input.source,
    status: "pending" as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, "quotes", id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchQuotes(): Promise<QuoteRecord[]> {
  const path = "quotes";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const rawItems = data["items"];
      const rawTotal = data["totalEstimate"];
      return {
        id: d.id,
        clientName: clampStr(data["clientName"], 120, "Cliente"),
        clientPhone: clampStr(data["clientPhone"], 40, ""),
        clientAddress: clampStr(data["clientAddress"], 250, ""),
        itemsText: clampStr(data["itemsText"], 4000, ""),
        items: Array.isArray(rawItems) ? (rawItems as QuoteItemPayload[]) : [],
        totalEstimate: typeof rawTotal === "number" ? rawTotal : 0,
        source: data["source"] === "budget_builder" ? "budget_builder" : "quick_form",
        status: (data["status"] as QuoteStatus) || "pending",
        createdAtMs: timestampToMs(data["createdAt"]),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateQuoteStatus(id: string, status: QuoteStatus): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `quotes/${safeId}`;
  try {
    await updateDoc(doc(db, "quotes", safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteQuoteInDb(id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `quotes/${safeId}`;
  try {
    await deleteDoc(doc(db, "quotes", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createContactMessage(input: {
  name: string;
  contact: string;
  email?: string;
  subject?: string;
  message: string;
}): Promise<string> {
  const id = makeDocId("msg");
  const path = `messages/${id}`;
  const payload = {
    name: clampStr(input.name, 120, "Visitante") || "Visitante",
    contact: clampStr(input.contact, 120, "Não informado") || "Não informado",
    email: clampStr(input.email, 160, ""),
    subject: clampStr(input.subject, 100, "Contato Geral") || "Contato Geral",
    message: clampStr(input.message, 3000, "") || "Mensagem",
    status: "unread" as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, "messages", id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchContactMessages(): Promise<MessageRecord[]> {
  const path = "messages";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: clampStr(data["name"], 120, "Visitante"),
        contact: clampStr(data["contact"], 120, ""),
        email: clampStr(data["email"], 160, ""),
        subject: clampStr(data["subject"], 100, "Contato"),
        message: clampStr(data["message"], 3000, ""),
        status: (data["status"] as MessageStatus) || "unread",
        createdAtMs: timestampToMs(data["createdAt"]),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `messages/${safeId}`;
  try {
    await updateDoc(doc(db, "messages", safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessageInDb(id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `messages/${safeId}`;
  try {
    await deleteDoc(doc(db, "messages", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function subscribeNewsletter(emailInput: string): Promise<string> {
  const email = clampStr(emailInput.toLowerCase(), 160);
  if (!EMAIL_REGEX.test(email)) {
    throw new Error("Por favor, informe um e-mail válido.");
  }
  const id = makeDocId("sub");
  const path = `newsletter/${id}`;
  try {
    await setDoc(doc(db, "newsletter", id), {
      email,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSubscribers(): Promise<SubscriberRecord[]> {
  const path = "newsletter";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        email: clampStr(data["email"], 160, ""),
        createdAtMs: timestampToMs(data["createdAt"]),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteSubscriberInDb(id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `newsletter/${safeId}`;
  try {
    await deleteDoc(doc(db, "newsletter", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export const PRIMARY_ADMIN_EMAIL = "davigabriel.d3v@gmail.com";

export async function checkIsUserAdmin(
  uid: string,
  email: string | null | undefined,
  _emailVerified: boolean,
  providerEmails: (string | null | undefined)[] = [],
): Promise<boolean> {
  const candidateEmails = [email, ...providerEmails]
    .filter((e): e is string => typeof e === "string" && e.trim().length > 0)
    .map((e) => e.trim().toLowerCase());
  if (candidateEmails.includes(PRIMARY_ADMIN_EMAIL)) return true;

  const safeUid = uid.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  if (!safeUid) return false;
  try {
    const snap = await getDoc(doc(db, "admins", safeUid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensurePrimaryAdminRecord(
  uid: string,
  email: string | null | undefined,
  displayName: string | null | undefined,
): Promise<void> {
  const normalized = (email ?? "").trim().toLowerCase();
  if (normalized !== PRIMARY_ADMIN_EMAIL) return;
  const safeUid = uid.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  if (!safeUid) return;
  const path = `admins/${safeUid}`;
  try {
    const ref = doc(db, "admins", safeUid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        email: clampStr(normalized, 160),
        name: clampStr(displayName || "Administrador Principal", 120) || "Administrador Principal",
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface AdminRecord {
  uid: string;
  email: string;
  name: string;
  createdAtMs: number;
}

export async function fetchAdmins(): Promise<AdminRecord[]> {
  const path = "admins";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        email: clampStr(data["email"], 160, ""),
        name: clampStr(data["name"], 120, "Administrador"),
        createdAtMs: timestampToMs(data["createdAt"]),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminInDb(input: {
  uid: string;
  email: string;
  name?: string;
}): Promise<void> {
  const safeUid = input.uid
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 128);
  const email = clampStr(input.email.trim().toLowerCase(), 160);
  const name = clampStr(input.name?.trim() || input.email.split("@")[0] || "Administrador", 120);
  if (!safeUid || safeUid.length < 4) {
    throw new Error("Informe um UID válido do Firebase Auth.");
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new Error("Informe um e-mail válido.");
  }
  const path = `admins/${safeUid}`;
  try {
    await setDoc(doc(db, "admins", safeUid), {
      email,
      name,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAdminInDb(uid: string): Promise<void> {
  const safeUid = uid.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `admins/${safeUid}`;
  try {
    await deleteDoc(doc(db, "admins", safeUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function dbProductToStoreProduct(p: DbProduct, idx = 0): Product {
  return {
    id: idx + 1,
    name: p.name,
    category: p.category,
    price: p.price,
    oldPrice: p.oldPrice,
    badge: p.badge,
    image: p.image,
    desc: p.desc,
  };
}

export interface DbTestimonial {
  id: string;
  name: string;
  role: string;
  initial: string;
  content: string;
  rating: number;
}

export async function fetchTestimonials(): Promise<DbTestimonial[]> {
  const path = "testimonials";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const rating =
        typeof data["rating"] === "number"
          ? Math.max(1, Math.min(5, Math.round(data["rating"])))
          : 5;
      const name = clampStr(data["name"], 120, "Cliente");
      return {
        id: d.id,
        name,
        role: clampStr(data["role"], 120, "Cliente"),
        initial: clampStr(data["initial"], 10, name.charAt(0).toUpperCase() || "C"),
        content: clampStr(data["content"], 1000, ""),
        rating,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeTestimonials(
  onChange: (testimonials: DbTestimonial[]) => void,
  onError?: (error: Error) => void,
): () => void {
  const path = "testimonials";
  const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const mapped = snap.docs.map((d) => {
        const data = d.data();
        const rating =
          typeof data["rating"] === "number"
            ? Math.max(1, Math.min(5, Math.round(data["rating"])))
            : 5;
        const name = clampStr(data["name"], 120, "Cliente");
        return {
          id: d.id,
          name,
          role: clampStr(data["role"], 120, "Cliente"),
          initial: clampStr(data["initial"], 10, name.charAt(0).toUpperCase() || "C"),
          content: clampStr(data["content"], 1000, ""),
          rating,
        };
      });
      onChange(mapped);
    },
    (error) => {
      onError?.(
        error instanceof Error ? error : new Error("Não foi possível sincronizar as avaliações."),
      );
    },
  );
}

export async function createTestimonialInDb(input: {
  name: string;
  role: string;
  initial?: string;
  content: string;
  rating: number;
}): Promise<string> {
  const id = makeDocId("testi");
  const path = `testimonials/${id}`;
  const name = clampStr(input.name, 120, "Cliente") || "Cliente";
  const initial =
    clampStr(input.initial, 10, name.charAt(0).toUpperCase() || "C") ||
    name.charAt(0).toUpperCase() ||
    "C";
  const rating = Math.max(1, Math.min(5, Math.round(input.rating || 5)));
  const payload = {
    name,
    role: clampStr(input.role, 120, "Cliente") || "Cliente",
    initial,
    content: clampStr(input.content, 1000, "") || "Avaliação",
    rating,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "testimonials", id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTestimonialInDb(
  id: string,
  input: {
    name: string;
    role: string;
    initial?: string;
    content: string;
    rating: number;
  },
): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `testimonials/${safeId}`;
  const name = clampStr(input.name, 120, "Cliente") || "Cliente";
  const initial =
    clampStr(input.initial, 10, name.charAt(0).toUpperCase() || "C") ||
    name.charAt(0).toUpperCase() ||
    "C";
  const rating = Math.max(1, Math.min(5, Math.round(input.rating || 5)));
  const payload = {
    name,
    role: clampStr(input.role, 120, "Cliente") || "Cliente",
    initial,
    content: clampStr(input.content, 1000, "") || "Avaliação",
    rating,
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, "testimonials", safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTestimonialInDb(id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);
  const path = `testimonials/${safeId}`;
  try {
    await deleteDoc(doc(db, "testimonials", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultTestimonialsInDb(): Promise<void> {
  for (const t of DEFAULT_TESTIMONIALS) {
    const id = `seed_${t.id}`;
    const path = `testimonials/${id}`;
    try {
      const existingSnap = await getDoc(doc(db, "testimonials", id));
      if (!existingSnap.exists()) {
        await setDoc(doc(db, "testimonials", id), {
          name: clampStr(t.name, 120),
          role: clampStr(t.role, 120),
          initial: clampStr(t.initial, 10),
          content: clampStr(t.content, 1000),
          rating: t.rating,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export function dbTestimonialToStoreTestimonial(t: DbTestimonial): Testimonial {
  return {
    id: t.id,
    name: t.name,
    role: t.role,
    initial: t.initial,
    content: t.content,
    rating: t.rating,
  };
}

export function formatBrazilPhone(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  // Strip Brazil country code (55) when pasted with DDI (12 or 13 digits)
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
    digits = digits.slice(2);
  }
  digits = digits.slice(0, 11);

  if (digits.length <= 2) {
    return `(${digits}`;
  }
  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);
  if (rest.length <= 4) {
    return `(${ddd}) ${rest}`;
  }
  if (rest.length <= 8) {
    return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
  }
  return `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5, 9)}`;
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) {
    digits = `55${digits}`;
  }
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

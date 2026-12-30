import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Filter,
  Headphones,
  ImageOff,
  Menu,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Truck,
  X,
  RefreshCw,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AiAssistantChat } from "@/components/sections/AiAssistantChat";
import { SiteFooter } from "@/components/sections/SiteFooter";
import {
  subscribeProducts,
  subscribeCatalogSettings,
  subscribeBanners,
  fetchFooterSettings,
  buildWhatsAppUrl,
  DEFAULT_CATALOG_SETTINGS,
  type CatalogSettings,
  type DbProduct,
  type BannerRecord,
} from "@/lib/db";
import {
  addItemToBudgetCart,
  getBudgetCart,
  saveBudgetCart,
  clearBudgetCart,
  CART_UPDATED_EVENT,
  type CartBudgetItem,
} from "@/lib/cart";
import logoImg from "/uploads/download.png";

export const Route = createFileRoute("/produtos")({
  head: () => ({
    meta: [
      { title: "Materiais de Construção e Ferramentas | NS Aparecida – Tucumã" },
      { name: "description", content: "Consulte o catálogo da NS Aparecida Home Center em Tucumã–PA: materiais de construção, ferramentas, elétrica, hidráulica, tintas e utilidades. Solicite orçamento pelo WhatsApp." },
    ],
    links: [{ rel: "canonical", href: "https://ns-aparecida-live.vercel.app/produtos" }],
  }),
  component: ProdutosPage,
});

function ProdutosPage() {
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("recent");

  useEffect(() => {
    const params = new URLSearchParams(searchStr);
    const buscaParam = params.get("busca");
    const categoriaParam = params.get("categoria");
    if (buscaParam !== null) {
      setSearchTerm(buscaParam);
    }
    if (categoriaParam !== null) {
      setSelectedCategory(categoriaParam || "all");
    }
  }, [searchStr]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartBudgetItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.priceNum * item.quantity, 0);
  const money = (value: number) =>
    value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [catalogSettings, setCatalogSettings] = useState<CatalogSettings>(DEFAULT_CATALOG_SETTINGS);
  const [banners, setBanners] = useState<BannerRecord[]>([]);
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [whatsappPhone, setWhatsappPhone] = useState("");

  useEffect(() => {
    const syncCart = () => setCartItems(getBudgetCart());
    syncCart();
    window.addEventListener(CART_UPDATED_EVENT, syncCart);
    window.addEventListener("storage", syncCart);
    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, []);

  useEffect(() => {
    void fetchFooterSettings()
      .then((settings) => setWhatsappPhone(settings.whatsappPhone))
      .catch(() => setWhatsappPhone(""));
  }, []);

  useEffect(() => {
    const unsubscribeSettings = subscribeCatalogSettings(setCatalogSettings, (error) =>
      console.error("Erro ao carregar destaques do catálogo:", error),
    );
    const unsubscribeBanners = subscribeBanners(setBanners, (error) =>
      console.error("Erro ao carregar banners:", error),
    );
    const unsubscribe = subscribeProducts(
      (items) => {
        setProducts(items);
        setIsLoading(false);
        setLoadError(null);
      },
      (error) => {
        setLoadError(error.message || "Não foi possível carregar o catálogo.");
        setIsLoading(false);
      },
    );
    return () => {
      unsubscribe();
      unsubscribeSettings();
      unsubscribeBanners();
    };
  }, []);

  useEffect(() => {
    if (!addedToast) return;
    const timeoutId = window.setTimeout(() => setAddedToast(null), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [addedToast]);

  const activeBanners = useMemo(
    () =>
      banners.filter((banner) => banner.active && banner.image).sort((a, b) => a.order - b.order),
    [banners],
  );

  useEffect(() => {
    setActiveBannerIndex(0);
  }, [activeBanners.length]);

  useEffect(() => {
    if (activeBanners.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveBannerIndex((current) => (current + 1) % activeBanners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [activeBanners.length]);

  const categories = useMemo(
    () =>
      Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, "pt-BR"),
      ),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLocaleLowerCase("pt-BR");
    const result = products.filter((p) => {
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      const matchesSearch =
        !term ||
        [p.name, p.desc || "", p.category].some((v) => v.toLocaleLowerCase("pt-BR").includes(term));
      return matchesCategory && matchesSearch;
    });
    if (sortBy === "name") result.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (sortBy === "price-low") result.sort((a, b) => a.priceNum - b.priceNum);
    if (sortBy === "price-high") result.sort((a, b) => b.priceNum - a.priceNum);
    return result;
  }, [products, selectedCategory, searchTerm, sortBy]);

  const handleAdd = (prod: DbProduct) => {
    const next = addItemToBudgetCart({
      id: prod.id,
      name: prod.name,
      category: prod.category,
      priceNum: prod.priceNum,
      priceStr: prod.price,
    });
    setCartItems(next);
    setAddedToast(prod.name);
  };

  const updateCartQuantity = (id: string, quantity: number) => {
    const next =
      quantity <= 0
        ? cartItems.filter((item) => item.id !== id)
        : cartItems.map((item) =>
            item.id === id ? { ...item, quantity: Math.min(100000, quantity) } : item,
          );
    saveBudgetCart(next);
    setCartItems(next);
  };

  const sendCartToWhatsApp = () => {
    if (!cartItems.length) return;
    const lines = cartItems.map(
      (item) =>
        "• " +
        item.name +
        " (" +
        item.category +
        ")\n  Quantidade: " +
        item.quantity +
        "\n  Valor unitário: " +
        (item.priceNum > 0 ? money(item.priceNum) : item.priceStr) +
        "\n  Subtotal: " +
        (item.priceNum > 0 ? money(item.priceNum * item.quantity) : "A consultar"),
    );
    const message =
      "Olá! Gostaria de solicitar um orçamento para os seguintes produtos:\n\n" +
      lines.join("\n\n") +
      "\n\n" +
      (cartTotal > 0 ? "Total estimado: " + money(cartTotal) + "\n" : "") +
      "Por favor, confirme disponibilidade, valores e entrega.";
    window.open(buildWhatsAppUrl(whatsappPhone, message), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900 flex flex-col font-sans">
      <div className="bg-slate-900 text-white text-[11px] sm:text-sm py-1.5 sm:py-2.5 px-3 sm:px-4 text-center font-medium">
        <span className="inline-flex flex-wrap items-center justify-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 sm:gap-y-1">
          <Truck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" /> Atendimento próximo,
          orçamento rápido e entrega para sua obra.{" "}
          <span className="text-primary">Fale com nossa equipe.</span>
        </span>
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-3 sm:gap-4">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <img
              src={logoImg}
              alt="NS Aparecida Home Center"
              className="h-9 w-9 sm:h-11 sm:w-11 object-contain rounded-xl"
            />
            <span className="flex flex-col">
              <strong className="text-sm sm:text-lg tracking-tight leading-tight">
                NS APARECIDA
              </strong>
              <span className="text-[9px] sm:text-[10px] text-slate-500 uppercase tracking-[.18em] sm:tracking-[.2em] font-bold">
                Home Center
              </span>
            </span>
          </Link>
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <Link to="/" className="hover:text-primary">
              Início
            </Link>
            <Link to="/produtos" className="text-primary">
              Produtos
            </Link>
            <Link to="/servicos" className="hover:text-primary">
              Serviços & Entrega
            </Link>
            <Link to="/sobre" className="hover:text-primary">
              Quem Somos
            </Link>
            <Link to="/contato" className="hover:text-primary">
              Contato
            </Link>
          </nav>
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold cursor-pointer transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:bg-slate-50 active:translate-y-0 active:scale-[0.97]"
            >
              <ShoppingCart className="h-4 w-4" /> Meu carrinho
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <Button
              asChild
              className="rounded-full bg-primary hover:bg-primary/90 text-white gap-2"
            >
              <a href={buildWhatsAppUrl(whatsappPhone)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </a>
            </Button>
          </div>
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
            <button
              type="button"
              onClick={() => {
                setCartOpen(true);
                setMobileMenuOpen(false);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold"
            >
              <ShoppingCart className="h-4 w-4" /> Meu carrinho ({cartCount})
            </button>
            <nav className="flex flex-col gap-2 text-sm font-semibold">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="p-2">
                Início
              </Link>
              <Link
                to="/produtos"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-primary"
              >
                Produtos
              </Link>
              <Link to="/servicos" onClick={() => setMobileMenuOpen(false)} className="p-2">
                Serviços & Entrega
              </Link>
              <Link to="/contato" onClick={() => setMobileMenuOpen(false)} className="p-2">
                Contato
              </Link>
            </nav>
            <Button asChild className="w-full rounded-full bg-primary">
              <a href={buildWhatsAppUrl(whatsappPhone)} target="_blank" rel="noopener noreferrer">
                Falar no WhatsApp
              </a>
            </Button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {activeBanners.length > 0 ? (
          <section className="relative isolate min-h-[250px] overflow-hidden bg-slate-900 text-white sm:min-h-[430px]">
            {activeBanners.map((banner, index) => (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-700 ${index === activeBannerIndex ? "opacity-100" : "pointer-events-none opacity-0"}`}
              >
                <img src={banner.image} alt="" className="h-full w-full object-cover" />
              </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/20" />
            {(() => {
              const banner = activeBanners[activeBannerIndex] ?? activeBanners[0];
              if (!banner) return null;
              const isExternal = /^https?:\/\//i.test(banner.buttonUrl);
              return (
                <div className="relative mx-auto flex min-h-[250px] max-w-7xl items-center px-4 py-10 sm:py-14 sm:min-h-[430px] sm:px-6 lg:px-8">
                  <div className="max-w-2xl">
                    <Badge className="mb-3 sm:mb-5 border border-primary/30 bg-primary/15 text-primary-foreground hover:bg-primary/15 text-[11px] sm:text-xs">
                      NS Aparecida Home Center
                    </Badge>
                    <h1 className="text-2xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                      {banner.title}
                    </h1>
                    {banner.subtitle && (
                      <p className="mt-3 sm:mt-5 max-w-xl text-xs sm:text-base leading-relaxed text-slate-100/90 sm:text-lg">
                        {banner.subtitle}
                      </p>
                    )}
                    {banner.buttonLabel && (
                      <a
                        href={banner.buttonUrl || "#catalogo"}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        className="mt-5 sm:mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 sm:px-6 sm:py-3.5 text-xs sm:text-base font-extrabold text-slate-950 transition-colors hover:bg-primary/90"
                      >
                        {banner.buttonLabel}
                        <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })()}
            {activeBanners.length > 1 && (
              <>
                <div className="absolute bottom-5 left-4 right-4 z-10 mx-auto flex max-w-7xl items-center justify-between sm:left-6 sm:right-6 lg:left-8 lg:right-8">
                  <div className="flex items-center gap-2">
                    {activeBanners.map((banner, index) => (
                      <button
                        key={banner.id}
                        type="button"
                        aria-label={`Mostrar banner ${index + 1}`}
                        onClick={() => setActiveBannerIndex(index)}
                        className={`h-2.5 rounded-full transition-all ${index === activeBannerIndex ? "w-8 bg-primary" : "w-2.5 bg-white/60"}`}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Banner anterior"
                      onClick={() =>
                        setActiveBannerIndex(
                          (current) => (current - 1 + activeBanners.length) % activeBanners.length,
                        )
                      }
                      className="rounded-full border border-white/40 bg-slate-950/30 px-3 py-2 text-xs font-bold text-white hover:bg-white/15"
                    >
                      Anterior
                    </button>
                    <button
                      type="button"
                      aria-label="Próximo banner"
                      onClick={() =>
                        setActiveBannerIndex((current) => (current + 1) % activeBanners.length)
                      }
                      className="rounded-full border border-white/40 bg-slate-950/30 px-3 py-2 text-xs font-bold text-white hover:bg-white/15"
                    >
                      Próximo
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        ) : (
          <section className="relative overflow-hidden bg-slate-800 text-white">
            <div
              className="absolute inset-0 opacity-25 bg-cover bg-center"
              style={{ backgroundImage: `url("${catalogSettings.heroImage}")` }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800/95 to-slate-800/55" />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-20 lg:py-24">
              <div className="max-w-2xl">
                <Badge className="mb-3 sm:mb-5 border border-primary/30 bg-primary/15 text-primary-foreground hover:bg-primary/15 text-[11px] sm:text-xs">
                  <Sparkles className="h-3 w-3 mr-1" /> {catalogSettings.heroBadge}
                </Badge>
                <h1 className="text-2xl sm:text-5xl lg:text-6xl font-black leading-[1.08] tracking-tight">
                  {catalogSettings.heroTitle}
                </h1>
                <p className="mt-3 sm:mt-5 max-w-xl text-xs sm:text-lg leading-relaxed text-slate-100/85">
                  {catalogSettings.heroSubtitle}
                </p>
                <div className="mt-5 sm:mt-8 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                  <a
                    href="#catalogo"
                    className="inline-flex justify-center items-center gap-2 rounded-full bg-primary px-5 py-2.5 sm:px-6 sm:py-3.5 text-xs sm:text-base font-extrabold text-slate-900 hover:bg-primary/90 transition-colors"
                  >
                    {catalogSettings.heroButtonLabel} <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href={buildWhatsAppUrl(whatsappPhone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex justify-center items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 sm:px-6 sm:py-3.5 text-xs sm:text-base font-bold text-white hover:bg-white/10"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Pedir orçamento
                  </a>
                </div>
                <div className="mt-6 sm:mt-9 flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-2 sm:gap-y-3 text-[11px] sm:text-sm font-medium text-slate-100/80">
                  <span className="inline-flex items-center gap-1.5 sm:gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" /> Compra com
                    confiança
                  </span>
                  <span className="inline-flex items-center gap-1.5 sm:gap-2">
                    <Truck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" /> Entrega para sua
                    obra
                  </span>
                  <span className="inline-flex items-center gap-1.5 sm:gap-2">
                    <Headphones className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" /> Atendimento
                    próximo
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-4 sm:-mt-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 rounded-2xl bg-white p-3 sm:p-5 shadow-lg shadow-slate-900/5 border border-slate-100">
            {[
              { icon: Truck, title: "Entrega", desc: "Consulte sua região" },
              { icon: CreditCard, title: "Pagamento", desc: "Condições facilitadas" },
              { icon: PackageCheck, title: "Variedade", desc: "Para toda a sua obra" },
              { icon: Headphones, title: "Atendimento", desc: "A gente ajuda a escolher" },
            ].map((item) => (
              <div
                key={item.title}
                className="group flex items-center gap-2 sm:gap-3 p-1.5 sm:p-2 rounded-xl transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-slate-50"
              >
                <div className="h-8 w-8 sm:h-10 sm:w-10 shrink-0 rounded-lg sm:rounded-xl bg-primary/10 text-primary flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white">
                  <item.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold truncate">{item.title}</p>
                  <p className="text-[10px] sm:text-xs text-slate-500 leading-tight">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-9 sm:pt-14 pb-6 sm:pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-4 sm:mb-6">
            <div>
              <p className="text-[10px] sm:text-xs font-black uppercase tracking-[.2em] text-primary">
                Compre com praticidade
              </p>
              <h2 className="mt-1 sm:mt-2 text-xl sm:text-3xl font-black tracking-tight">
                Encontre o que precisa
              </h2>
              <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500">
                Pesquise no catálogo ou navegue pelas categorias.
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(whatsappPhone)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs sm:text-sm font-bold text-primary hover:text-slate-900 inline-flex items-center gap-1.5 sm:gap-2"
            >
              Precisa de ajuda? Fale conosco <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </a>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {catalogSettings.promoCards.map((item, index) => (
              <button
                key={index}
                onClick={() => {
                  const match = categories.find(
                    (c) =>
                      c === item.category ||
                      c.toLocaleLowerCase("pt-BR") === item.category.toLocaleLowerCase("pt-BR"),
                  );
                  if (match) {
                    setSelectedCategory(match);
                    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="group relative h-28 sm:h-48 overflow-hidden rounded-2xl bg-slate-800 text-left"
              >
                <img
                  src={item.image}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 to-slate-950/15" />
                <div className="relative flex h-full flex-col justify-end p-3.5 sm:p-5 text-white">
                  <span className="text-base sm:text-lg font-black">{item.title}</span>
                  <span className="text-[11px] sm:text-xs text-white/75">{item.description}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section
          id="catalogo"
          className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16 scroll-mt-24 sm:scroll-mt-28"
        >
          <div className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-3.5 sm:p-6 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5 sm:gap-5">
              <div>
                <p className="text-[10px] sm:text-xs font-black uppercase tracking-[.2em] text-primary">
                  Catálogo NS Aparecida
                </p>
                <h2 className="mt-1 sm:mt-2 text-xl sm:text-3xl font-black tracking-tight">
                  Produtos em destaque
                </h2>
                <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-slate-500">
                  {isLoading
                    ? "Carregando catálogo..."
                    : `${filteredProducts.length} produto(s) encontrado(s)`}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:w-80">
                  <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="O que você está procurando?"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-11 rounded-xl border-slate-200 bg-slate-50 pl-10"
                  />
                </div>
                <label className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
                  <SlidersHorizontal className="h-4 w-4 text-slate-500" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="h-11 min-w-0 bg-transparent text-sm font-semibold outline-none"
                  >
                    <option value="recent">Mais recentes</option>
                    <option value="name">Nome A–Z</option>
                    <option value="price-low">Menor preço</option>
                    <option value="price-high">Maior preço</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
              <Button
                variant={selectedCategory === "all" ? "default" : "outline"}
                onClick={() => setSelectedCategory("all")}
                className={`shrink-0 rounded-full ${selectedCategory === "all" ? "bg-primary hover:bg-primary/90" : "border-slate-200"}`}
              >
                Todos os produtos
              </Button>
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-full ${selectedCategory === category ? "bg-primary hover:bg-primary/90" : "border-slate-200"}`}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          {loadError && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center space-y-3"
            >
              <p className="font-bold text-red-800">Não foi possível carregar os produtos.</p>
              <p className="text-sm text-red-700">{loadError}</p>
              <Button variant="outline" onClick={() => window.location.reload()} className="gap-2">
                <RefreshCw className="h-4 w-4" /> Tentar novamente
              </Button>
            </div>
          )}
          {isLoading && !loadError && (
            <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border bg-white animate-pulse">
                  <div className="h-40 sm:h-52 bg-slate-100" />
                  <div className="p-4 space-y-3">
                    <div className="h-3 w-1/3 rounded bg-slate-100" />
                    <div className="h-5 w-4/5 rounded bg-slate-100" />
                    <div className="h-7 w-1/2 rounded bg-slate-100" />
                    <div className="h-10 rounded-full bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          )}
          {!isLoading &&
            !loadError &&
            (filteredProducts.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <Filter className="mx-auto h-10 w-10 text-slate-300" />
                <h3 className="mt-4 text-lg font-black">Nenhum produto encontrado</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Experimente outro termo ou limpe os filtros.
                </p>
                <Button
                  variant="outline"
                  className="mt-4 rounded-full"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchTerm("");
                  }}
                >
                  Limpar filtros
                </Button>
              </div>
            ) : (
              <div className="mt-5 sm:mt-6 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
                {filteredProducts.map((prod) => (
                  <Card
                    key={prod.id}
                    className="group overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl flex flex-col"
                  >
                    <div className="relative aspect-square overflow-hidden bg-slate-100">
                      {prod.image ? (
                        <img
                          src={prod.image}
                          alt={prod.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-300">
                          <ImageOff className="h-8 w-8 sm:h-10 sm:w-10" />
                        </div>
                      )}
                      {prod.badge && (
                        <Badge className="absolute left-1.5 top-1.5 sm:left-2 sm:top-2 border-0 bg-primary text-white shadow text-[9px] sm:text-xs px-1.5 py-0.5 sm:px-2.5">
                          {prod.badge}
                        </Badge>
                      )}
                      <span className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 rounded-full bg-white/90 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wide text-slate-600 max-w-[90%] truncate">
                        {prod.category}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-2.5 sm:p-4">
                      <h3 className="min-h-[2.2rem] sm:min-h-[2.5rem] text-xs sm:text-base font-extrabold leading-snug text-slate-900 line-clamp-2">
                        {prod.name}
                      </h3>
                      {prod.desc && (
                        <p className="mt-1 hidden sm:block text-xs leading-relaxed text-slate-500 line-clamp-2">
                          {prod.desc}
                        </p>
                      )}
                      <div className="mt-auto pt-2.5 sm:pt-4">
                        <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
                          <span className="text-sm sm:text-xl font-black text-primary">
                            {prod.price}
                          </span>
                          {prod.oldPrice && (
                            <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                              {prod.oldPrice}
                            </span>
                          )}
                        </div>
                        <Button
                          onClick={() => handleAdd(prod)}
                          className="mt-2 sm:mt-3 h-8 sm:h-10 w-full rounded-full bg-slate-800 text-[11px] sm:text-sm font-bold text-white hover:bg-primary/90"
                        >
                          <ShoppingCart className="mr-1 sm:mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />{" "}
                          Adicionar
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ))}
        </section>

        <section className="bg-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-black uppercase tracking-[.2em] text-primary">
                Atendimento especializado
              </p>
              <h2 className="mt-2 max-w-2xl text-2xl sm:text-3xl font-black text-slate-900">
                Não encontrou o que procura?
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Nossa equipe pode ajudar a localizar o material ideal e montar seu orçamento.
              </p>
            </div>
            <Button
              asChild
              className="shrink-0 rounded-full bg-primary px-6 py-6 text-white hover:bg-primary/90"
            >
              <a href={buildWhatsAppUrl(whatsappPhone)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="mr-2 h-5 w-5" /> Conversar com a equipe{" "}
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </section>
      </main>

      {addedToast && (
        <div className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 z-50 flex items-center gap-3 rounded-2xl border border-primary/30 bg-white p-4 shadow-2xl sm:max-w-md">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1 text-sm">
            <strong className="block truncate">{addedToast}</strong>
            <span className="text-slate-500">Adicionado ao seu orçamento.</span>
          </div>
          <Link
            to="/"
            hash="montador-orcamento"
            className="shrink-0 text-xs font-extrabold text-primary underline"
          >
            Ver orçamento
          </Link>
          <button onClick={() => setAddedToast(null)} aria-label="Fechar aviso">
            <X className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      )}
      {cartOpen && (
        <div
          className="fixed inset-0 z-[70] flex justify-end bg-slate-950/50"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCartOpen(false);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Meu carrinho"
            className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-xl font-black">Meu carrinho</h2>
                <p className="text-xs text-slate-500">{cartCount} item(ns) selecionado(s)</p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Fechar carrinho"
                className="rounded-full p-2 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {cartItems.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingCart className="mx-auto h-12 w-12 text-slate-300" />
                  <h3 className="mt-4 font-bold">Seu carrinho está vazio</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Adicione produtos do catálogo para continuar.
                  </p>
                  <Button
                    className="mt-5 rounded-full bg-primary"
                    onClick={() => setCartOpen(false)}
                  >
                    Continuar comprando
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-3 border-b border-slate-100 pb-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">{item.category}</p>
                        <p className="mt-1 text-sm font-semibold text-primary">
                          {item.priceNum > 0 ? money(item.priceNum) : item.priceStr}
                        </p>
                        <div className="mt-3 flex items-center gap-3">
                          <button
                            type="button"
                            aria-label={"Diminuir quantidade de " + item.name}
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            className="h-8 w-8 rounded-full border border-slate-200 font-bold"
                          >
                            −
                          </button>
                          <span className="min-w-5 text-center text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={"Aumentar quantidade de " + item.name}
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            className="h-8 w-8 rounded-full border border-slate-200 font-bold"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, 0)}
                            className="ml-auto text-xs font-semibold text-red-600 hover:underline"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                      <div className="text-right text-sm font-bold">
                        {item.priceNum > 0 ? money(item.priceNum * item.quantity) : "A consultar"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {cartItems.length > 0 && (
              <div className="space-y-3 border-t border-slate-200 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-600">Total estimado</span>
                  <strong className="text-xl font-black">
                    {cartTotal > 0 ? money(cartTotal) : "A consultar"}
                  </strong>
                </div>
                <p className="text-xs text-slate-500">
                  Valores sujeitos à confirmação pela equipe. Frete e disponibilidade serão
                  informados no atendimento.
                </p>
                <Button
                  onClick={sendCartToWhatsApp}
                  className="h-12 w-full rounded-full bg-green-600 font-extrabold text-white hover:bg-green-700"
                >
                  <WhatsAppIcon className="mr-2 h-5 w-5" /> Finalizar pelo WhatsApp
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    clearBudgetCart();
                    setCartItems([]);
                  }}
                  className="w-full text-xs font-semibold text-slate-500 hover:text-red-600"
                >
                  Esvaziar carrinho
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
      <SiteFooter />
      <AiAssistantChat />
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Building2,
  Wrench,
  Zap,
  Droplets,
  Paintbrush,
  ShieldCheck,
  Phone,
  MapPin,
  Clock,
  Search,
  ShoppingCart,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  Star,
  Truck,
  Percent,
  Calculator,
  Send,
  Sparkles,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

import logoImg from "/uploads/download.png";
import heroImg from "@/assets/hero-home-center.jpg";
import produtosVariosImg from "@/assets/produtos-varios.jpg";

import { useEffect } from "react";
import { ComoComprar } from "@/components/sections/ComoComprar";
import { Depoimentos } from "@/components/sections/Depoimentos";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { AiAssistantChat } from "@/components/sections/AiAssistantChat";
import {
  createContactMessage,
  createQuoteRequest,
  defaultProductsAsDb,
  fetchProducts,
  fetchFooterSettings,
  buildWhatsAppUrl,
  formatBrazilPhone,
  DEFAULT_FOOTER_SETTINGS,
  type DbProduct,
} from "@/lib/db";
import { addItemToBudgetCart } from "@/lib/cart";
import { ColorSimulatorSection } from "@/components/sections/ColorSimulatorSection";
import { BudgetBuilderSection } from "@/components/sections/BudgetBuilderSection";
import { FAQ } from "@/components/sections/FAQ";
import { useInViewReveal } from "@/lib/animations";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NS Aparecida - Home Center | Construção, Reforma e Decoração" },
      {
        name: "description",
        content:
          "Tudo para construir, reformar e decorar sua casa com o melhor atendimento, entrega rápida e preços imperdíveis em NS Aparecida Home Center.",
      },
      { property: "og:title", content: "NS Aparecida - Home Center" },
      { property: "og:description", content: "Tudo para construir, reformar e decorar sua casa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://ns-aparecida-live.vercel.app/" }],
  }),
  component: Index,
});

const CATEGORIES = [
  {
    id: "construcao",
    name: "Materiais de Construção",
    icon: Building2,
    desc: "Cimento, areia, tijolos, argamassa e estruturas",
  },
  {
    id: "ferramentas",
    name: "Ferramentas & Ferragens",
    icon: Wrench,
    desc: "Manuais, elétricas, furadeiras, EPIs e parafusos",
  },
  {
    id: "eletrica",
    name: "Elétrica & Iluminação",
    icon: Zap,
    desc: "Fios, disjuntores, lâmpadas LED e luminárias",
  },
  {
    id: "hidraulica",
    name: "Hidráulica",
    icon: Droplets,
    desc: "Tubos, conexões, caixas d'água e registros",
  },
  {
    id: "tintas",
    name: "Tintas & Impermeabilizantes",
    icon: Paintbrush,
    desc: "Tintas acrílicas, esmaltes, massas e selantes",
  },
  {
    id: "utilidades",
    name: "Casa & Utilidades",
    icon: ShieldCheck,
    desc: "Organizadores, utilidades do lar e jardinagem",
  },
];

const FEATURED_PRODUCTS = [
  {
    id: 1,
    name: "Cimento CP II-Z 50kg",
    category: "Construção",
    price: "R$ 34,90",
    oldPrice: "R$ 39,90",
    badge: "Mais Vendido",
    image: heroImg,
  },
  {
    id: 2,
    name: "Furadeira de Impacto 650W Profissional",
    category: "Ferramentas",
    price: "R$ 219,90",
    oldPrice: "R$ 269,90",
    badge: "15% OFF",
    image: produtosVariosImg,
  },
  {
    id: 3,
    name: "Tinta Acrílica Fosco 18L Branco Neve",
    category: "Tintas",
    price: "R$ 189,90",
    oldPrice: "R$ 219,90",
    badge: "Oferta",
    image: produtosVariosImg,
  },
  {
    id: 4,
    name: "Kit Disjuntores e Caixa de Distribuição",
    category: "Elétrica",
    price: "R$ 149,00",
    oldPrice: "R$ 179,00",
    badge: "Essencial",
    image: heroImg,
  },
];

export function Index({ targetSection }: { targetSection?: string } = {}) {
  // Reveal animation hooks for key sections
  const departmentsRef = useInViewReveal<HTMLElement>(0.1);
  const offersRef = useInViewReveal<HTMLElement>(0.15);
  const budgetSectionRef = useInViewReveal<HTMLElement>(0.2);
  const whyUsRef = useInViewReveal<HTMLElement>(0.25);

  useEffect(() => {
    if (targetSection) {
      const targetId = targetSection === "orcamento" ? "orcamento" : targetSection;
      const el =
        document.getElementById(targetId) || document.getElementById(`montador-${targetId}`);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth" });
        }, 150);
      }
    }
  }, [targetSection]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [whatsappDisplayPhone, setWhatsappDisplayPhone] = useState("");
  const [topBar, setTopBar] = useState({
    text1: DEFAULT_FOOTER_SETTINGS.topBarText1,
    text2: DEFAULT_FOOTER_SETTINGS.topBarText2,
    linkLabel: DEFAULT_FOOTER_SETTINGS.topBarLinkLabel,
  });

  useEffect(() => {
    void fetchFooterSettings()
      .then((settings) => {
        setWhatsappPhone(settings.whatsappPhone);
        setWhatsappDisplayPhone(formatBrazilPhone(settings.whatsappPhone || settings.phone));
        setTopBar({
          text1: settings.topBarText1,
          text2: settings.topBarText2,
          linkLabel: settings.topBarLinkLabel,
        });
      })
      .catch(() => {});
  }, []);
  const [budgetItems, setBudgetItems] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [budgetSent, setBudgetSent] = useState(false);
  const [budgetSubmitting, setBudgetSubmitting] = useState(false);
  const [budgetError, setBudgetError] = useState<string | null>(null);

  const [contactName, setContactName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const [addedToast, setAddedToast] = useState<string | null>(null);

  // Load products from Firestore (admin editable), fallback to defaults if empty
  const [allProducts, setAllProducts] = useState<DbProduct[]>([]);
  useEffect(() => {
    void fetchProducts()
      .then((prods) => {
        if (prods.length > 0) setAllProducts(prods);
      })
      .catch(() => {});
  }, []);

  const handleBudgetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim() || !budgetItems.trim() || budgetSubmitting)
      return;
    setBudgetSubmitting(true);
    setBudgetError(null);
    try {
      await createQuoteRequest({
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        itemsText: budgetItems.trim(),
        source: "quick_form",
      });
      setBudgetSent(true);
      const msg = `Olá! Meu nome é ${clientName.trim()} (${clientPhone.trim()}). Gostaria de solicitar orçamento para: ${budgetItems.trim()}`;
      window.open(buildWhatsAppUrl(whatsappPhone, msg), "_blank", "noopener,noreferrer");
    } catch {
      setBudgetError("Não foi possível registrar seu orçamento agora. Tente novamente.");
    } finally {
      setBudgetSubmitting(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactInfo.trim() || !contactMsg.trim() || contactSending) return;
    setContactSending(true);
    setContactError(null);
    try {
      await createContactMessage({
        name: contactName.trim(),
        contact: contactInfo.trim(),
        email: contactInfo.includes("@") ? contactInfo.trim() : "",
        subject: "Mensagem via Página Inicial",
        message: contactMsg.trim(),
      });
      setContactSent(true);
      setContactName("");
      setContactInfo("");
      setContactMsg("");
    } catch {
      setContactError("Não foi possível enviar sua mensagem. Tente novamente.");
    } finally {
      setContactSending(false);
    }
  };

  const handleAddFeaturedToBudget = (prod: {
    id: string | number;
    name: string;
    category: string;
    price: string;
    priceNum?: number;
  }) => {
    const priceNum =
      typeof prod.priceNum === "number"
        ? prod.priceNum
        : parseFloat(prod.price.replace(/R\$/gi, "").replace(/\./g, "").replace(",", ".").trim()) ||
          0;
    addItemToBudgetCart({
      id: String(prod.id),
      name: prod.name,
      category: prod.category,
      priceNum,
      priceStr: prod.price,
    });
    setAddedToast(prod.name);
    setTimeout(() => setAddedToast(null), 3000);
    const el = document.getElementById("montador-orcamento");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const defaultList = defaultProductsAsDb()
    .slice(0, 4)
    .map((d, i) => ({
      ...d,
      image: FEATURED_PRODUCTS[i]?.image ?? d.image,
    }));
  const featuredProductsToDisplay = allProducts.length > 0 ? allProducts.slice(0, 4) : defaultList;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Top Banner / Announcement */}
      {(topBar.text1.trim() || topBar.text2.trim() || topBar.linkLabel.trim()) && (
        <div className="bg-primary text-primary-foreground text-[11px] sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4 text-center font-medium leading-snug flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 sm:gap-4">
          {topBar.text1.trim() && <span>{topBar.text1}</span>}
          {topBar.text1.trim() && topBar.text2.trim() && (
            <span className="hidden md:inline">|</span>
          )}
          {topBar.text2.trim() && <span>{topBar.text2}</span>}
          {(topBar.text1.trim() || topBar.text2.trim()) && topBar.linkLabel.trim() && (
            <span className="hidden md:inline">|</span>
          )}
          {topBar.linkLabel.trim() && (
            <Link to="/contato" className="underline hover:opacity-85">
              {topBar.linkLabel}
            </Link>
          )}
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group">
            <img
              src={logoImg}
              alt="NS Aparecida Home Center"
              className="h-9 w-9 sm:h-12 sm:w-12 object-contain rounded-lg shadow-xs group-hover:scale-105 transition-transform"
            />
            <div className="flex flex-col">
              <span className="font-bold text-base sm:text-xl tracking-tight text-foreground leading-tight">
                NS APARECIDA
              </span>
              <span className="text-[9px] sm:text-xs text-muted-foreground uppercase tracking-widest font-semibold">
                Home Center
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="text-primary font-bold">
              Início
            </Link>
            <Link to="/produtos" className="hover:text-primary transition-colors">
              Catálogo
            </Link>
            <Link to="/servicos" className="hover:text-primary transition-colors">
              Serviços
            </Link>
            <Link to="/sobre" className="hover:text-primary transition-colors">
              Quem Somos
            </Link>
            <Link to="/contato" className="hover:text-primary transition-colors">
              Contato
            </Link>
          </nav>

          {/* Contact & Actions */}
          <div className="hidden lg:flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="p-2 bg-primary/10 text-primary rounded-full">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold text-foreground">
                  {whatsappDisplayPhone || "WhatsApp da loja"}
                </p>
                <p className="text-[10px]">Atendimento via WhatsApp</p>
              </div>
            </div>
            <Button
              asChild
              className="rounded-full bg-orange-500 hover:bg-orange-600 text-white gap-2 shadow-sm"
            >
              <a href={buildWhatsAppUrl(whatsappPhone)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="h-4 w-4" />
                Orçamento WhatsApp
              </a>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-foreground hover:bg-accent rounded-md"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-border bg-card px-4 py-4 space-y-3 animate-in slide-in-from-top-2">
            <nav className="flex flex-col space-y-2 pt-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md bg-primary/10 text-primary font-bold"
              >
                Início
              </Link>
              <Link
                to="/produtos"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-accent font-medium"
              >
                Catálogo de Produtos
              </Link>
              <Link
                to="/servicos"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-accent font-medium"
              >
                Serviços & Entrega
              </Link>
              <Link
                to="/sobre"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-accent font-medium"
              >
                Quem Somos
              </Link>
              <Link
                to="/contato"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-accent font-medium"
              >
                Contato
              </Link>
              <Button
                asChild
                className="w-full bg-orange-500 hover:bg-orange-600 text-white gap-2 mt-2"
              >
                <a href={buildWhatsAppUrl(whatsappPhone)} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="h-4 w-4" />
                  Chamar no WhatsApp
                </a>
              </Button>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white py-10 sm:py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-25 mix-blend-overlay">
          <img src={heroImg} alt="Home Center Interior" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <Badge className="bg-primary/25 text-primary-foreground border-primary/30 px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-sm font-semibold rounded-full gap-1.5 inline-flex items-center">
                <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" /> O maior Home Center
                da região
              </Badge>
              <h1 className="text-[28px] sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]">
                Tudo para <span className="text-primary">Construir</span>,{" "}
                <span className="text-primary">Reformar</span> e{" "}
                <span className="text-primary">Decorar</span>
              </h1>
              <p className="text-sm sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Produtos de qualidade superior, desde o alicerce até o acabamento final. Preços
                competitivos, facilidade no pagamento e entrega pontual na sua obra.
              </p>
              <div className="flex flex-wrap gap-2.5 sm:gap-4 pt-2 sm:pt-4">
                <Button
                  asChild
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full gap-2 h-10 px-5 text-xs sm:h-11 sm:px-8 sm:text-sm shadow-lg"
                >
                  <Link to="/orcamento">
                    <Calculator className="h-4 w-4 sm:h-5 sm:w-5" />
                    Fazer Orçamento Rápido
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="bg-white !text-orange-500 border-white hover:bg-orange-50 hover:!text-orange-600 rounded-full gap-2 h-10 px-5 text-xs sm:h-11 sm:px-8 sm:text-sm font-bold shadow-md"
                >
                  <Link to="/departamentos">
                    Ver Departamentos
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-5 sm:pt-8 border-t border-slate-700/60 mt-5 sm:mt-8">
                <div>
                  <p className="text-lg sm:text-3xl font-bold text-primary">+15.000</p>
                  <p className="text-[10px] sm:text-sm text-slate-400 leading-tight">
                    Itens à pronta entrega
                  </p>
                </div>
                <div>
                  <p className="text-lg sm:text-3xl font-bold text-primary">10x</p>
                  <p className="text-[10px] sm:text-sm text-slate-400 leading-tight">
                    Sem juros no cartão
                  </p>
                </div>
                <div>
                  <p className="text-lg sm:text-3xl font-bold text-primary">100%</p>
                  <p className="text-[10px] sm:text-sm text-slate-400 leading-tight">
                    Garantia e procedência
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 hidden lg:block">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-700/50 bg-slate-800">
                <img
                  src={produtosVariosImg}
                  alt="Produtos NS Aparecida"
                  className="w-full h-[400px] object-cover hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-6">
                  <div className="space-y-1">
                    <span className="bg-primary text-primary-foreground text-xs font-bold px-2.5 py-1 rounded">
                      DESTAQUE DA SEMANA
                    </span>
                    <h3 className="text-xl font-bold text-white mt-1">
                      Linha Completa de Acabamentos e Ferramentas
                    </h3>
                    <p className="text-xs text-slate-300">
                      Visite nossa loja física ou solicite seu orçamento online.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Departments Section */}
      <section ref={departmentsRef} id="departamentos" className="py-11 sm:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-16 space-y-2 sm:space-y-4">
            <h2 className="text-xs sm:text-sm font-bold text-primary tracking-widest uppercase">
              Nossos Setores
            </h2>
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Explore Nossos Departamentos
            </h3>
            <p className="text-muted-foreground text-sm sm:text-base">
              Tudo o que você precisa reunido em um só lugar, com orientação técnica especializada
              para sua obra.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
            {CATEGORIES.map((cat, idx) => {
              const IconComp = cat.icon;
              return (
                <Card
                  key={idx}
                  className="group hover:shadow-xl transition-all duration-300 border-border/80 hover:border-primary/50 overflow-hidden bg-card"
                >
                  <CardContent className="p-5 sm:p-8 flex flex-col items-start space-y-3 sm:space-y-4">
                    <div className="p-3 sm:p-4 bg-primary/10 group-hover:bg-primary group-hover:text-primary-foreground text-primary rounded-2xl transition-all duration-300 group-hover:scale-110">
                      <IconComp className="h-6 w-6 sm:h-8 sm:w-8" />
                    </div>
                    <h4 className="text-base sm:text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {cat.name}
                    </h4>
                    <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                      {cat.desc}
                    </p>
                    <Link
                      to="/produtos"
                      className="inline-flex items-center text-xs sm:text-sm font-semibold text-primary pt-1 sm:pt-2 group-hover:underline gap-1"
                    >
                      Consultar itens{" "}
                      <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Como Comprar Section */}
      <ComoComprar />

      {/* Featured Offers */}
      <section ref={offersRef} id="ofertas" className="py-11 sm:py-20 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-7 sm:mb-12 gap-3 sm:gap-4">
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-primary tracking-widest uppercase">
                Ofertas Especiais
              </h2>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
                Destaques da Semana
              </h3>
            </div>
            <Button asChild variant="outline" size="sm" className="rounded-full w-fit sm:h-9">
              <Link to="/produtos">
                Ver Catálogo Completo <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {featuredProductsToDisplay.map((prod, idx) => (
              <Card
                key={idx}
                className="group overflow-hidden hover:shadow-xl transition-all duration-300 border-border flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-32 sm:h-48 bg-muted overflow-hidden">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <Badge className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-primary text-primary-foreground font-bold border-none text-[10px] sm:text-xs px-1.5 py-0.5 sm:px-2.5">
                      {prod.badge}
                    </Badge>
                  </div>
                  <div className="p-3 sm:p-5 space-y-1 sm:space-y-2">
                    <span className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase block truncate">
                      {prod.category}
                    </span>
                    <h4 className="text-xs sm:text-base font-bold text-foreground line-clamp-2 leading-snug">
                      {prod.name}
                    </h4>
                    <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2 pt-1 sm:pt-2">
                      <span className="text-base sm:text-2xl font-extrabold text-primary">
                        {prod.price}
                      </span>
                      <span className="text-[10px] sm:text-xs text-muted-foreground line-through">
                        {prod.oldPrice}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-3 sm:p-5 pt-0">
                  <Button
                    type="button"
                    onClick={() => handleAddFeaturedToBudget(prod)}
                    className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 sm:gap-2 h-8 sm:h-9 text-[11px] sm:text-sm px-2 sm:px-4"
                  >
                    <ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="sm:hidden">Orçamento</span>
                    <span className="hidden sm:inline">Adicionar ao Orçamento</span>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Budget / Quote Section */}
      <section
        ref={budgetSectionRef}
        id="orcamento"
        className="py-11 sm:py-20 bg-slate-900 text-white relative overflow-hidden"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center space-y-3 sm:space-y-4 mb-7 sm:mb-12">
            <Badge className="bg-primary text-primary-foreground font-bold px-3 py-1">
              Orçamento Rápido
            </Badge>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Precisa de materiais para sua obra?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
              Monte sua lista de materiais ou escreva o que precisa abaixo. Nossa equipe comercial
              responderá com o melhor orçamento em minutos via WhatsApp.
            </p>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 sm:p-10 shadow-2xl">
            {budgetSent ? (
              <div className="text-center py-12 space-y-4">
                <CheckCircle2 className="h-16 w-16 text-primary mx-auto" />
                <h3 className="text-2xl font-bold text-white">
                  Orçamento Encaminhado com Sucesso!
                </h3>
                <p className="text-slate-300 max-w-md mx-auto">
                  Você está sendo redirecionado para o WhatsApp com sua lista pronta para envio à
                  nossa equipe.
                </p>
                <Button
                  onClick={() => setBudgetSent(false)}
                  variant="outline"
                  className="border-slate-600 text-white mt-4"
                >
                  Enviar Novo Orçamento
                </Button>
              </div>
            ) : (
              <form onSubmit={handleBudgetSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-200">Seu Nome *</label>
                    <Input
                      placeholder="Ex: João da Silva"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      required
                      className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-200">
                      Seu WhatsApp / Telefone *
                    </label>
                    <Input
                      placeholder="Ex: (11) 98888-8888"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      required
                      className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-200">
                    Lista de Materiais / Produtos Necessários *
                  </label>
                  <Textarea
                    placeholder="Ex: 20 sacos de cimento, 3m³ de areia média, 500 tijolos baiana, 2 tubos de PVC 100mm..."
                    rows={4}
                    value={budgetItems}
                    onChange={(e) => setBudgetItems(e.target.value)}
                    required
                    className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>

                {budgetError && (
                  <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                    {budgetError}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={budgetSubmitting}
                  size="lg"
                  className="w-full bg-accent hover:bg-accent/90 text-white font-bold py-4 rounded-xl gap-2 shadow-lg"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  {budgetSubmitting ? "Salvando Orçamento..." : "Enviar Orçamento via WhatsApp"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section ref={whyUsRef} id="sobre" className="py-11 sm:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-16 space-y-2 sm:space-y-4">
            <h2 className="text-xs sm:text-sm font-bold text-primary tracking-widest uppercase">
              Nossos Diferenciais
            </h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
              Por que escolher a NS Aparecida?
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground">
              Tradição, confiança e compromisso com o seu projeto do início ao fim.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4 sm:gap-8">
            <div className="group p-5 sm:p-8 rounded-2xl bg-muted/40 border border-border space-y-3 sm:space-y-4 text-center flex flex-col items-center transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40 hover:bg-card">
              <div className="p-3 sm:p-4 bg-primary/10 text-primary rounded-full transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                <Truck className="h-6 w-6 sm:h-8 sm:w-8" />
              </div>
              <h4 className="text-lg sm:text-xl font-bold transition-colors duration-300 group-hover:text-primary">
                Entrega Garantida na Obra
              </h4>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                Frota própria equipada para entregar seus materiais com rapidez, segurança e
                pontualidade no endereço da obra.
              </p>
            </div>

            <div className="group p-5 sm:p-8 rounded-2xl bg-muted/40 border border-border space-y-3 sm:space-y-4 text-center flex flex-col items-center transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40 hover:bg-card">
              <div className="p-3 sm:p-4 bg-primary/10 text-primary rounded-full transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                <Star className="h-6 w-6 sm:h-8 sm:w-8" />
              </div>
              <h4 className="text-lg sm:text-xl font-bold transition-colors duration-300 group-hover:text-primary">
                Atendimento Especializado
              </h4>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                Equipe com anos de experiência pronta para orientar sobre quantidades, melhores
                materiais e soluções para sua construção.
              </p>
            </div>

            <div className="group p-5 sm:p-8 rounded-2xl bg-muted/40 border border-border space-y-3 sm:space-y-4 text-center flex flex-col items-center transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40 hover:bg-card">
              <div className="p-3 sm:p-4 bg-primary/10 text-primary rounded-full transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                <Percent className="h-6 w-6 sm:h-8 sm:w-8" />
              </div>
              <h4 className="text-lg sm:text-xl font-bold transition-colors duration-300 group-hover:text-primary">
                Preço Justo e Condições
              </h4>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                Melhores condições de pagamento do mercado, parcerias com construtores e descontos
                especiais para grandes volumes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <Depoimentos />

      {/* Color Simulator Live Section */}
      <ColorSimulatorSection />

      {/* Budget Builder (Cart / PDF Exporter) */}
      <BudgetBuilderSection />

      {/* FAQ Section */}
      <FAQ />

      {/* Store Location & Contact */}
      <section id="contato" className="py-11 sm:py-20 bg-muted/30 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-4 sm:space-y-6">
              <Badge className="bg-primary/20 text-primary font-bold">Localização e Horários</Badge>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Visite Nossa Loja Física
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Venha tomar um café conosco e conhecer nosso showroom completo com ferramentas,
                materiais de construção e artigos de decoração.
              </p>

              <div className="space-y-3 sm:space-y-4 pt-1 sm:pt-2">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="p-2.5 sm:p-3 bg-primary/10 text-primary rounded-lg shrink-0">
                    <MapPin className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-foreground">Endereço</h4>
                    <p className="text-muted-foreground text-xs sm:text-sm">
                      Av. Principal, 1000 - Centro - São Paulo / SP
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="p-2.5 sm:p-3 bg-primary/10 text-primary rounded-lg shrink-0">
                    <Clock className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-foreground">
                      Horário de Funcionamento
                    </h4>
                    <p className="text-muted-foreground text-xs sm:text-sm">
                      Segunda a Sexta: das 07:30 às 18:00
                    </p>
                    <p className="text-muted-foreground text-xs sm:text-sm">
                      Sábado: das 08:00 às 14:00
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="p-2.5 sm:p-3 bg-primary/10 text-primary rounded-lg shrink-0">
                    <Phone className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-foreground">
                      Contato Direto
                    </h4>
                    <p className="text-muted-foreground text-xs sm:text-sm">
                      Telefone / WhatsApp: {whatsappDisplayPhone || "(11) 99999-9999"}
                    </p>
                    <p className="text-muted-foreground text-xs sm:text-sm">
                      E-mail: contato@nsaparecidahomecenter.com.br
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-5 sm:p-8 shadow-lg space-y-4 sm:space-y-6">
              <h3 className="text-lg sm:text-xl font-bold">Envie sua Dúvida ou Mensagem</h3>
              {contactSent ? (
                <div className="py-8 text-center space-y-3">
                  <CheckCircle2 className="h-12 w-12 text-primary mx-auto" />
                  <h4 className="font-bold text-lg">Mensagem enviada com sucesso!</h4>
                  <p className="text-sm text-muted-foreground">
                    Sua mensagem foi registrada e retornaremos em breve.
                  </p>
                  <Button type="button" variant="outline" onClick={() => setContactSent(false)}>
                    Enviar outra mensagem
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nome</label>
                    <Input
                      placeholder="Seu nome completo"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      required
                      className="bg-muted/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">E-mail ou Telefone</label>
                    <Input
                      placeholder="Seu e-mail ou WhatsApp"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      required
                      className="bg-muted/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Mensagem</label>
                    <Textarea
                      placeholder="Como podemos te ajudar hoje?"
                      rows={3}
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      required
                      className="bg-muted/50"
                    />
                  </div>
                  {contactError && <p className="text-xs text-destructive">{contactError}</p>}
                  <Button
                    type="submit"
                    disabled={contactSending}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3"
                  >
                    {contactSending ? "Enviando..." : "Enviar Mensagem"}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {addedToast && (
        <div className="fixed bottom-20 left-3 right-3 sm:right-auto sm:bottom-6 sm:left-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
          <span className="text-xs sm:text-sm">
            <strong>{addedToast}</strong> adicionado ao Montador de Orçamento!
          </span>
        </div>
      )}

      {/* Footer */}
      <SiteFooter />

      {/* AI Floating Assistant */}
      <AiAssistantChat />
    </div>
  );
}

export const HomePage = Index;

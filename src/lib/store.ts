import { useState, useEffect } from "react";

export interface Product {
  id: number;
  name: string;
  category: string;
  price: string;
  oldPrice: string;
  badge: string;
  image: string;
  desc: string;
}

export interface LiaConfig {
  name: string;
  greeting: string;
  subtitle: string;
  companyKnowledge?: string;
  quickPrompts: string[];
  customQA: { keyword: string; response: string }[];
}

export type BioButtonStyle = "card" | "pill" | "outline" | "soft" | "hard" | "feature";

export const BIO_BUTTON_STYLE_OPTIONS: {
  id: BioButtonStyle;
  label: string;
  description: string;
}[] = [
  { id: "card", label: "Cartão Clássico", description: "Cantos arredondados com borda sutil" },
  { id: "pill", label: "Cápsula", description: "Botões totalmente arredondados" },
  { id: "outline", label: "Contorno Limpo", description: "Borda marcada com fundo leve" },
  { id: "soft", label: "Suave", description: "Superfície macia sem borda pesada" },
  { id: "hard", label: "Sombra Marcada", description: "Estilo editorial com sombra sólida" },
  { id: "feature", label: "Card Completo", description: "Card expandido com descrição e rodapé" },
];

export type BioBlockType = "link" | "divider";
export type BioDividerStyle = "solid" | "dashed" | "space";
export type BioDividerSpacing = "sm" | "md" | "lg";

export interface BioLinkItem {
  id: string;
  label: string;
  url: string;
  icon: string;
  highlight?: boolean;
  type?: BioBlockType | undefined;
  dividerStyle?: BioDividerStyle | undefined;
  dividerSpacing?: BioDividerSpacing | undefined;
  style?: BioButtonStyle | undefined;
  description?: string | undefined;
  iconImage?: string | undefined;
  cardMapUrl?: string | undefined;
  cardImage?: string | undefined;
}

export interface BioContactCard {
  title?: string | undefined;
  phoneLine?: string | undefined;
  hoursLine?: string | undefined;
  enabled?: boolean | undefined;
}

export const DEFAULT_CONTACT_CARD: BioContactCard = {
  title: "Central de Atendimento",
  phoneLine: "(11) 99999-9999 • São Paulo / SP",
  hoursLine: "Segunda a Sábado: 08h às 18h",
  enabled: true,
};

export interface BioConfig {
  title: string;
  subtitle: string;
  avatar: string;
  buttonStyle?: BioButtonStyle;
  links: BioLinkItem[];
  contactCard?: BioContactCard;
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Cimento CP II-Z 50kg",
    category: "construcao",
    price: "R$ 34,90",
    oldPrice: "R$ 39,90",
    badge: "Mais Vendido",
    image: "/uploads/download.png",
    desc: "Cimento de alta resistência para alicerces, contrapisos e lajes.",
  },
  {
    id: 2,
    name: "Furadeira de Impacto 650W Profissional",
    category: "ferramentas",
    price: "R$ 219,90",
    oldPrice: "R$ 269,90",
    badge: "15% OFF",
    image: "/uploads/download.png",
    desc: "Potência e durabilidade para perfurações em concreto, madeira e aço.",
  },
  {
    id: 3,
    name: "Tinta Acrílica Fosco 18L Branco Neve",
    category: "tintas",
    price: "R$ 189,90",
    oldPrice: "R$ 219,90",
    badge: "Oferta",
    image: "/uploads/download.png",
    desc: "Excelente cobertura, rendimento superior e acabamento impecável.",
  },
  {
    id: 4,
    name: "Kit Disjuntores e Caixa de Distribuição",
    category: "eletrica",
    price: "R$ 149,00",
    oldPrice: "R$ 179,00",
    badge: "Essencial",
    image: "/uploads/download.png",
    desc: "Segurança total para a rede elétrica residencial ou comercial.",
  },
  {
    id: 5,
    name: "Tubos e Conexões PVC Esgoto 100mm",
    category: "hidraulica",
    price: "R$ 45,90",
    oldPrice: "R$ 52,00",
    badge: "Qualidade",
    image: "/uploads/download.png",
    desc: "Sistemas hidráulicos resistentes com vedação perfeita.",
  },
  {
    id: 6,
    name: "Argamassa AC-III para Porcelanatos 20kg",
    category: "construcao",
    price: "R$ 38,50",
    oldPrice: "R$ 44,00",
    badge: "Destaque",
    image: "/uploads/download.png",
    desc: "Colagem ultra forte para pisos e revestimentos de grandes formatos.",
  },
];

export const DEFAULT_LIA: LiaConfig = {
  name: "Lia",
  greeting:
    "Olá! Sou a Lia, assistente virtual da NS Aparecida Home Center. Posso responder qualquer dúvida sobre nossa loja, produtos, preços, entrega, pagamento e enviar links diretos do catálogo. Como posso ajudar hoje?",
  subtitle: "Especialista em Construção e Reformas",
  companyKnowledge:
    "A NS Aparecida Home Center atua há mais de 15 anos oferecendo materiais de construção, reforma e decoração completos para obras residenciais e comerciais.\n" +
    "- Departamentos: Construção, Ferramentas, Tintas e Acabamentos, Elétrica, Hidráulica, Pisos e Revestimentos.\n" +
    "- Entrega: Frota própria com entrega rápida em toda a região e frete grátis para compras acima de R$ 300 (com agendamento na obra).\n" +
    "- Pagamento: Pix, dinheiro, cartão de débito e crédito em até 10x sem juros, além de condições especiais para construtores e grandes volumes.\n" +
    "- Trocas e garantia: Todos os produtos têm garantia legal; trocas em até 30 dias com nota fiscal.\n" +
    "- Recursos online: Catálogo completo com carrinho de orçamento, Montador de Orçamento e Simulador de Cores ao vivo pela câmera.",
  quickPrompts: [
    "Qual o preço do cimento?",
    "Como funciona a entrega?",
    "Quais as formas de pagamento?",
    "Onde fica a loja física?",
  ],
  customQA: [
    {
      keyword: "cimento",
      response:
        "O Cimento CP II-Z 50kg está por R$ 34,90 com desconto para volume. Temos à pronta entrega!",
    },
    {
      keyword: "entrega",
      response:
        "Fazemos entrega rápida com frota própria em toda a região. Frete grátis acima de R$ 300!",
    },
    {
      keyword: "pagamento",
      response:
        "Parcelamos em até 10x sem juros no cartão de crédito, ou via Pix com condição especial.",
    },
  ],
};

export const DEFAULT_BIO: BioConfig = {
  title: "NS Aparecida Home Center",
  subtitle: "Construção, Reforma e Decoração do início ao fim da sua obra.",
  avatar: "/uploads/download.png",
  buttonStyle: "card",
  links: [
    { id: "1", label: "Falar com a IA Lia (Chat)", url: "#ia", icon: "Sparkles", highlight: true },
    {
      id: "2",
      label: "Simulador de Cores na Câmera",
      url: "https://ns-aparecida-live.vercel.app/",
      icon: "Palette",
      highlight: true,
    },
    {
      id: "3",
      label: "Orçamento via WhatsApp",
      url: "https://wa.me/",
      icon: "MessageCircle",
      highlight: false,
    },
    {
      id: "4",
      label: "Catálogo Completo de Produtos",
      url: "/produtos",
      icon: "Package",
      highlight: false,
    },
    {
      id: "5",
      label: "Simulador e Montador de Orçamento",
      url: "/orcamento",
      icon: "Calculator",
      highlight: false,
    },
    {
      id: "6",
      label: "Instagram Oficial",
      url: "https://instagram.com",
      icon: "Instagram",
      highlight: false,
    },
    {
      id: "7",
      label: "Como Chegar na Loja Física",
      url: "https://maps.google.com",
      icon: "MapPin",
      highlight: false,
    },
  ],
};

export function getStoredProducts(): Product[] {
  if (typeof window === "undefined") return DEFAULT_PRODUCTS;
  const saved = localStorage.getItem("ns_products");
  if (!saved) {
    localStorage.setItem("ns_products", JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  }
  try {
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? (parsed as Product[]) : DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export function saveStoredProducts(products: Product[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("ns_products", JSON.stringify(products));
}

export function getStoredLia(): LiaConfig {
  if (typeof window === "undefined") return DEFAULT_LIA;
  const saved = localStorage.getItem("ns_lia");
  if (!saved) {
    localStorage.setItem("ns_lia", JSON.stringify(DEFAULT_LIA));
    return DEFAULT_LIA;
  }
  try {
    const parsed: unknown = JSON.parse(saved);
    const config = parsed as Partial<LiaConfig>;
    return {
      ...DEFAULT_LIA,
      ...config,
      companyKnowledge:
        typeof config.companyKnowledge === "string"
          ? config.companyKnowledge
          : DEFAULT_LIA.companyKnowledge,
      quickPrompts: Array.isArray(config.quickPrompts)
        ? config.quickPrompts.filter((p): p is string => typeof p === "string")
        : DEFAULT_LIA.quickPrompts,
      customQA: Array.isArray(config.customQA)
        ? config.customQA.filter(
            (qa): qa is { keyword: string; response: string } =>
              qa != null && typeof qa.keyword === "string" && typeof qa.response === "string",
          )
        : DEFAULT_LIA.customQA,
    };
  } catch {
    return DEFAULT_LIA;
  }
}

export function saveStoredLia(lia: LiaConfig) {
  if (typeof window === "undefined") return;
  localStorage.setItem("ns_lia", JSON.stringify(lia));
}

export function getStoredBio(): BioConfig {
  if (typeof window === "undefined") return DEFAULT_BIO;
  const saved = localStorage.getItem("ns_bio");
  if (!saved) {
    localStorage.setItem("ns_bio", JSON.stringify(DEFAULT_BIO));
    return DEFAULT_BIO;
  }
  try {
    const parsed: unknown = JSON.parse(saved);
    const config = parsed as Partial<BioConfig>;
    return {
      ...DEFAULT_BIO,
      ...config,
      links: Array.isArray(config.links)
        ? config.links
            .filter(
              (lnk): lnk is BioLinkItem =>
                lnk != null &&
                typeof lnk.id === "string" &&
                typeof lnk.label === "string" &&
                typeof lnk.url === "string" &&
                typeof lnk.icon === "string",
            )
            .map((lnk) => ({
              id: lnk.id,
              label: lnk.label,
              url: lnk.url,
              icon: lnk.icon,
              highlight: !!lnk.highlight,
              ...(lnk.type === "divider" ? { type: "divider" as const } : {}),
              ...(lnk.dividerStyle ? { dividerStyle: lnk.dividerStyle } : {}),
              ...(lnk.dividerSpacing ? { dividerSpacing: lnk.dividerSpacing } : {}),
              ...(lnk.style ? { style: lnk.style } : {}),
              ...(typeof lnk.description === "string" && lnk.description
                ? { description: lnk.description }
                : {}),
              ...(typeof lnk.iconImage === "string" && lnk.iconImage
                ? { iconImage: lnk.iconImage }
                : {}),
              ...(typeof lnk.cardMapUrl === "string" && lnk.cardMapUrl
                ? { cardMapUrl: lnk.cardMapUrl }
                : typeof lnk.cardImage === "string" && lnk.cardImage
                  ? { cardImage: lnk.cardImage }
                  : {}),
            }))
        : DEFAULT_BIO.links,
      contactCard: {
        ...DEFAULT_CONTACT_CARD,
        ...(config.contactCard && typeof config.contactCard === "object"
          ? {
              ...(typeof config.contactCard.title === "string"
                ? { title: config.contactCard.title }
                : {}),
              ...(typeof config.contactCard.phoneLine === "string"
                ? { phoneLine: config.contactCard.phoneLine }
                : {}),
              ...(typeof config.contactCard.hoursLine === "string"
                ? { hoursLine: config.contactCard.hoursLine }
                : {}),
              ...(typeof config.contactCard.enabled === "boolean"
                ? { enabled: config.contactCard.enabled }
                : {}),
            }
          : {}),
      },
    };
  } catch {
    return DEFAULT_BIO;
  }
}

export function saveStoredBio(bio: BioConfig) {
  if (typeof window === "undefined") return;
  localStorage.setItem("ns_bio", JSON.stringify(bio));
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  initial: string;
  content: string;
  rating: number;
}

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: "1",
    name: "Carlos Andrade",
    role: "Mestre de Obras",
    initial: "C",
    content:
      "Já faz 10 anos que compro na NS Aparecida. Nunca me deixaram na mão: preço justo, entrega em dia e material de primeira linha. Recomendo de olhos fechados.",
    rating: 5,
  },
  {
    id: "2",
    name: "Mariana Souza",
    role: "Arquiteta",
    initial: "M",
    content:
      "O atendimento técnico é excelente. Orientam sobre quantidades, medidas e compatibilidade dos materiais, o que economiza muito tempo na obra.",
    rating: 5,
  },
  {
    id: "3",
    name: "Roberto Lima",
    role: "Cliente de Construção Residencial",
    initial: "R",
    content:
      "Fiz toda a construção da minha casa com eles. O orçamentista me ajudou com a lista completa de materiais e a entrega chegou certinha no prazo.",
    rating: 4,
  },
];

export function getStoredTestimonials(): Testimonial[] {
  if (typeof window === "undefined") return DEFAULT_TESTIMONIALS;
  const saved = localStorage.getItem("ns_testimonials");
  if (!saved) {
    localStorage.setItem("ns_testimonials", JSON.stringify(DEFAULT_TESTIMONIALS));
    return DEFAULT_TESTIMONIALS;
  }
  try {
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? (parsed as Testimonial[]) : DEFAULT_TESTIMONIALS;
  } catch {
    return DEFAULT_TESTIMONIALS;
  }
}

export function saveStoredTestimonials(testimonials: Testimonial[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("ns_testimonials", JSON.stringify(testimonials));
}

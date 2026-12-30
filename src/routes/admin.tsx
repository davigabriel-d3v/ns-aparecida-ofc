import { createFileRoute, Link, useLocation, useNavigate, Outlet } from "@tanstack/react-router";
import { Fragment, useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  ShieldCheck,
  LogOut,
  Package,
  Bot,
  Sparkles,
  Plus,
  Trash2,
  Edit3,
  Save,
  CheckCircle2,
  ArrowLeft,
  Globe,
  ClipboardList,
  MessageSquare,
  Mail,
  RefreshCw,
  AlertCircle,
  Loader2,
  Download,
  Copy,
  Phone,
  MapPin,
  LayoutDashboard,
  Users,
  Search,
  Menu,
  X,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Send,
  FileSpreadsheet,
  CopyPlus,
  Clock,
  Check,
  XCircle,
  Eye,
  Reply,
  ImageOff,
  ChevronDown,
  ImagePlus,
  Upload,
  Palette,
  Calculator,
  Instagram,
  Minus,
  GripVertical,
  Star,
  EyeOff,
  Lock,
  ShieldAlert,
  RotateCcw,
  BookOpen,
  User,
} from "lucide-react";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signOut as authSignOut } from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { LiaMessageContent } from "@/components/chat/LiaMessageContent";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DEFAULT_LIA,
  DEFAULT_BIO,
  saveStoredTestimonials,
  BIO_BUTTON_STYLE_OPTIONS,
  type LiaConfig,
  type BioConfig,
  type Testimonial,
} from "@/lib/store";
import { getBioButtonVisualClasses, resolveBioButtonStyle } from "@/lib/bio-styles";
import {
  extractSafeGoogleMapsEmbedUrl,
  sanitizeCardImageSrc,
  sanitizeIconImageSrc,
  compressImageFileToDataUrl,
  compressIconFileToDataUrl,
  compressBannerFileToDataUrl,
} from "@/lib/bio-media";
import { useAuth } from "@/lib/auth-context";
import {
  fetchProducts,
  fetchCatalogSettings,
  saveCatalogSettingsInDb,
  fetchBanners,
  createBannerInDb,
  updateBannerInDb,
  deleteBannerInDb,
  type BannerRecord,
  type BannerInput,
  DEFAULT_CATALOG_SETTINGS,
  type CatalogSettings,
  fetchProductCategories,
  createProductCategoryInDb,
  deleteProductCategoryInDb,
  type ProductCategoryRecord,
  createProductInDb,
  updateProductInDb,
  deleteProductInDb,
  seedDefaultProductsInDb,
  fetchLiaSettings,
  saveLiaSettingsInDb,
  fetchBioSettings,
  saveBioSettingsInDb,
  fetchFooterSettings,
  saveFooterSettingsInDb,
  DEFAULT_FOOTER_SETTINGS,
  type FooterSettings,
  fetchQuotes,
  updateQuoteStatus,
  deleteQuoteInDb,
  fetchContactMessages,
  updateContactMessageStatus,
  deleteContactMessageInDb,
  fetchSubscribers,
  deleteSubscriberInDb,
  fetchTestimonials,
  createTestimonialInDb,
  updateTestimonialInDb,
  deleteTestimonialInDb,
  seedDefaultTestimonialsInDb,
  dbTestimonialToStoreTestimonial,
  fetchAdmins,
  addAdminInDb,
  deleteAdminInDb,
  checkIsUserAdmin,
  formatNumberToBRL,
  formatBrazilPhone,
  parsePriceToNumber,
  PRIMARY_ADMIN_EMAIL,
  type DbProduct,
  type QuoteRecord,
  type QuoteStatus,
  type MessageRecord,
  type MessageStatus,
  type SubscriberRecord,
  type AdminRecord,
  type DbTestimonial,
} from "@/lib/db";
import logoImg from "/uploads/download.png";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel Administrativo | NS Aparecida Home Center" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type AdminSection =
  | "overview"
  | "products"
  | "banners"
  | "quotes"
  | "messages"
  | "lia"
  | "bio"
  | "whalink"
  | "testimonials"
  | "newsletter"
  | "admins"
  | "automation"
  | "siteSettings";

const SECTION_LABELS: Record<AdminSection, string> = {
  overview: "Visão Geral",
  products: "Catálogo de Produtos",
  banners: "Gerenciar Banners",
  quotes: "Orçamentos",
  messages: "Mensagens",
  lia: "Assistente IA Lia",
  bio: "Página /bio",
  whalink: "WhaLink",
  testimonials: "Avaliações",
  newsletter: "Newsletter",
  admins: "Equipe & Administradores",
  automation: "Automação",
  siteSettings: "Configurações do Site",
};

export const ADMIN_SECTION_PATHS: Record<AdminSection, string> = {
  overview: "visao-geral",
  products: "produtos",
  banners: "banners",
  quotes: "orcamentos",
  messages: "mensagens",
  lia: "lia",
  bio: "bio",
  whalink: "whalink",
  testimonials: "avaliacoes",
  newsletter: "newsletter",
  admins: "administradores",
  automation: "automacao",
  siteSettings: "configuracoes-do-site",
};

export const PATH_TO_ADMIN_SECTION: Record<string, AdminSection> = {
  "visao-geral": "overview",
  overview: "overview",
  produtos: "products",
  products: "products",
  banners: "banners",
  orcamentos: "quotes",
  quotes: "quotes",
  mensagens: "messages",
  messages: "messages",
  lia: "lia",
  bio: "bio",
  whalink: "whalink",
  avaliacoes: "testimonials",
  depoimentos: "testimonials",
  testimonials: "testimonials",
  newsletter: "newsletter",
  administradores: "admins",
  admins: "admins",
  automacao: "automation",
  automation: "automation",
  "configuracoes-do-site": "siteSettings",
  configuracoes: "siteSettings",
  siteSettings: "siteSettings",
};

const CATEGORY_LABELS: Record<string, string> = {
  construcao: "Construção",
  ferramentas: "Ferramentas",
  eletrica: "Elétrica",
  hidraulica: "Hidráulica",
  tintas: "Tintas",
  utilidades: "Utilidades",
};

const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  pending: "Pendente",
  contacted: "Em Atendimento",
  completed: "Concluído",
  cancelled: "Cancelado",
};

const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  unread: "Não lida",
  read: "Lida",
  replied: "Respondida",
};

function formatDateTimePt(ms: number): string {
  try {
    return new Date(ms).toLocaleString("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return "";
  }
}

function formatDateShortPt(ms: number): string {
  try {
    return new Date(ms).toLocaleDateString("pt-BR");
  } catch {
    return "";
  }
}

function sanitizePhoneForWhatsApp(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  if (digits.startsWith("55")) return digits;
  return `55${digits}`;
}

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const escapeCell = (cell: string) => `"${cell.replace(/"/g, '""')}"`;
  const csvContent = [
    headers.map(escapeCell).join(","),
    ...rows.map((r) => r.map((c) => escapeCell(c ?? "")).join(",")),
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function ProductThumb({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className="h-10 w-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
        <ImageOff className="h-4 w-4" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-10 w-10 rounded-lg object-cover border border-slate-200 bg-slate-50 shrink-0"
    />
  );
}

function QuoteStatusIndicator({ status }: { status: QuoteStatus }) {
  switch (status) {
    case "pending":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <Clock className="h-3.5 w-3.5 text-amber-600" />
          {QUOTE_STATUS_LABELS[status]}
        </span>
      );
    case "contacted":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
          <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
          {QUOTE_STATUS_LABELS[status]}
        </span>
      );
    case "completed":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          {QUOTE_STATUS_LABELS[status]}
        </span>
      );
    case "cancelled":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
          <XCircle className="h-3.5 w-3.5 text-red-600" />
          {QUOTE_STATUS_LABELS[status]}
        </span>
      );
  }
}

function MessageStatusIndicator({ status }: { status: MessageStatus }) {
  switch (status) {
    case "unread":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <Mail className="h-3.5 w-3.5 text-amber-600" />
          {MESSAGE_STATUS_LABELS[status]}
        </span>
      );
    case "read":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <Eye className="h-3.5 w-3.5 text-slate-500" />
          {MESSAGE_STATUS_LABELS[status]}
        </span>
      );
    case "replied":
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <Check className="h-3.5 w-3.5 text-emerald-600" />
          {MESSAGE_STATUS_LABELS[status]}
        </span>
      );
  }
}

function WhatsAppAutomationFlow() {
  const [isAnimating, setIsAnimating] = useState(true);
  const [simulation, setSimulation] = useState<"idle" | "running" | "done">("idle");
  const [selectedPath, setSelectedPath] = useState<"products" | "quote" | "human">("products");
  const [step, setStep] = useState(0);
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({
    trigger: { x: 450, y: 24 },
    wait: { x: 450, y: 145 },
    menu: { x: 450, y: 266 },
    products: { x: 70, y: 450 },
    quote: { x: 450, y: 450 },
    human: { x: 830, y: 450 },
    productEnd: { x: 70, y: 650 },
    quoteEnd: { x: 450, y: 650 },
    condition: { x: 830, y: 650 },
  });
  const [draggingNode, setDraggingNode] = useState<{ id: string; dx: number; dy: number } | null>(
    null,
  );
  const paths = [
    {
      id: "products" as const,
      n: "01",
      title: "Ver produtos",
      icon: Package,
      tone: "blue",
      opening:
        "Olá! Tudo bem? Como posso te ajudar hoje? Me conta o que você está procurando que te envio as melhores opções 😊",
      objective:
        "Entender o que o cliente procura; mostrar produtos disponíveis, fotos, preços e condições de pagamento.",
      fields: "Nome do Produto (obrigatório)",
      finish: "Encaminha para atendente finalizar a compra.",
    },
    {
      id: "quote" as const,
      n: "02",
      title: "Solicitar orçamento",
      icon: Calculator,
      tone: "amber",
      opening:
        "Olá! Tudo bem? Para eu te indicar as melhores opções que façam sentido para você, você já tem um orçamento ou faixa de valor em mente? 😊",
      objective:
        "Identificar produtos, montar lista, coletar dados, revisar solicitação e encaminhar.",
      fields: "Produtos e valor do orçamento (obrigatórios)",
      finish: "Encaminha a solicitação completa para atendente.",
    },
    {
      id: "human" as const,
      n: "03",
      title: "Falar com atendente",
      icon: Users,
      tone: "emerald",
      opening: "Olá! Tudo bem? Como posso te ajudar hoje? 😊",
      objective: "Ajudar o cliente e identificar a intenção da última resposta.",
      fields: "Coleta livre por conversa",
      finish: "Direciona para produto, orçamento ou encerra.",
    },
  ];
  const selected = paths.find((path) => path.id === selectedPath) || paths[0];
  const simulationSteps =
    selectedPath === "products"
      ? [
          "Mensagem recebida",
          "Aguardar 7 segundos",
          "Enviar menu principal",
          "Cliente escolhe: Ver produtos",
          "Assistente coleta o nome do produto",
          "Assistente conclui o atendimento",
          "Perguntar se deseja falar com atendente",
          "Encaminhar para equipe humana",
        ]
      : selectedPath === "quote"
        ? [
            "Mensagem recebida",
            "Aguardar 7 segundos",
            "Enviar menu principal",
            "Cliente escolhe: Solicitar orçamento",
            "Coletar lista de produtos",
            "Coletar valor do orçamento",
            "Revisar solicitação",
            "Encaminhar orçamento para equipe humana",
          ]
        : [
            "Mensagem recebida",
            "Aguardar 7 segundos",
            "Enviar menu principal",
            "Cliente escolhe: Falar com atendente",
            "Assistente geral atende o cliente",
            "Verificar a última resposta",
            "Direcionar para produto, orçamento ou encerrar",
          ];
  const tones: Record<string, string> = {
    blue: "border-blue-200 bg-blue-50 text-blue-700",
    amber: "border-amber-200 bg-amber-50 text-amber-700",
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
  };
  const beginSimulation = (path: "products" | "quote" | "human") => {
    setSelectedPath(path);
    setStep(0);
    setSimulation("running");
  };
  const advanceSimulation = () => {
    if (step + 1 >= simulationSteps.length) setSimulation("done");
    else setStep((current) => current + 1);
  };
  const nodeClass = "rounded-xl border bg-white p-3 shadow-sm";
  const nodeLabel = "text-[9px] font-bold uppercase tracking-wider text-slate-400";
  return (
    <div className="space-y-5">
      <style>
        {
          ".flow-wire{stroke:#10b981;stroke-width:2.5;fill:none;stroke-linecap:round;stroke-dasharray:7 7;animation:flow-flow 1.1s linear infinite}@keyframes flow-flow{to{stroke-dashoffset:-24}}.flow-paused .flow-wire{animation-play-state:paused}.flow-node-active{border-color:#10b981!important;box-shadow:0 0 0 3px #10b98122,0 8px 24px #0f766e18!important}@media(prefers-reduced-motion:reduce){.flow-wire{animation:none!important}}"
        }{" "}
      </style>
      <div className="rounded-2xl bg-gradient-to-br from-[#092e25] via-[#123b32] to-slate-900 p-5 text-white shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
              <WhatsAppIcon className="h-7 w-7" />
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-[.18em] text-emerald-300">
                EDITOR VISUAL · FLUXO FLUXO
              </div>
              <h2 className="mt-1 text-xl font-bold sm:text-2xl">NS APARECIDA - HOME CENTER</h2>
              <p className="mt-1 text-xs text-emerald-50/70">
                Diagrama de nós e conexões baseado no arquivo enviado, com demonstração interativa
                do percurso.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[10px] text-white">
            Gatilho: qualquer mensagem · 7s · 3 opções
          </span>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Mapa visual do fluxo</h3>
            <p className="text-[10px] text-slate-500">
              Caixas representam nós; linhas mostram as conexões e saídas configuradas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAnimating((v) => !v)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-600"
          >
            {isAnimating ? "Pausar conectores" : "Animar conectores"}
          </button>
        </div>
        <div className="overflow-auto bg-slate-100 p-4 sm:p-6">
          <div className="mb-3 flex items-center gap-2 text-[10px] text-slate-500">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Conexões animadas
            </span>
            <span>
              Arraste qualquer caixa para reorganizar o diagrama. As linhas acompanham os nós.
            </span>
          </div>
          <div
            data-flow-canvas="true"
            className="relative mx-auto touch-none rounded-xl border border-slate-200 bg-white shadow-inner"
            style={{
              width: 1120,
              height: 790,
              minWidth: 1120,
              backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
            onPointerMove={(event) => {
              if (!draggingNode) return;
              const rect = event.currentTarget.getBoundingClientRect();
              setNodePositions((current) => ({
                ...current,
                [draggingNode.id]: {
                  x: Math.max(8, Math.min(890, event.clientX - rect.left - draggingNode.dx)),
                  y: Math.max(8, Math.min(690, event.clientY - rect.top - draggingNode.dy)),
                },
              }));
            }}
            onPointerUp={() => setDraggingNode(null)}
            onPointerCancel={() => setDraggingNode(null)}
          >
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              viewBox="0 0 1120 790"
              aria-hidden="true"
            >
              {[
                "trigger|wait",
                "wait|menu",
                "menu|products",
                "menu|quote",
                "menu|human",
                "products|productEnd",
                "quote|quoteEnd",
                "human|condition",
              ].map((edge) => {
                const [from, to] = edge.split("|");
                const p = nodePositions[from],
                  q = nodePositions[to];
                const sx = p.x + 110,
                  sy = p.y + 70,
                  ex = q.x + 110,
                  ey = q.y;
                const bend = Math.max(36, Math.abs(ey - sy) * 0.45);
                const d =
                  "M " +
                  sx +
                  " " +
                  sy +
                  " C " +
                  sx +
                  " " +
                  (sy + bend) +
                  ", " +
                  ex +
                  " " +
                  (ey - bend) +
                  ", " +
                  ex +
                  " " +
                  ey;
                return (
                  <g key={edge}>
                    <path
                      d={d}
                      stroke="#10b981"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="8 9"
                      fill="none"
                      opacity=".2"
                    />
                    <path
                      className={isAnimating ? "flow-wire" : ""}
                      d={d}
                      stroke="#059669"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="8 9"
                      fill="none"
                    />
                    <circle r="4" fill="#10b981">
                      <animateMotion dur="2.4s" repeatCount="indefinite" path={d} />
                    </circle>
                  </g>
                );
              })}
            </svg>
            {(
              [
                {
                  id: "trigger",
                  title: "Gatilho · início",
                  sub: "Qualquer mensagem recebida",
                  detail: "Prioridade 100 · reentrada a cada 1 dia",
                  icon: MessageSquare,
                  color: "border-emerald-300",
                },
                {
                  id: "wait",
                  title: "Ação · digitação",
                  sub: "Aguardar 7 segundos",
                  detail: "Pausa antes de apresentar as opções",
                  icon: Clock,
                  color: "border-sky-300",
                },
                {
                  id: "menu",
                  title: "Menu principal",
                  sub: "Como podemos ajudar?",
                  detail: "Selecione uma das três opções abaixo",
                  icon: ClipboardList,
                  color: "border-violet-300",
                },
                {
                  id: "products",
                  title: "Assistente IA · 01",
                  sub: "Ver produtos",
                  detail: "Coleta: nome do produto (obrigatório)",
                  icon: Package,
                  color: "border-blue-300",
                },
                {
                  id: "quote",
                  title: "Assistente IA · 02",
                  sub: "Solicitar orçamento",
                  detail: "Coleta: produtos e valor do orçamento",
                  icon: Calculator,
                  color: "border-amber-300",
                },
                {
                  id: "human",
                  title: "Assistente IA · 03",
                  sub: "Falar com atendente",
                  detail: "Atendimento geral e leitura da última resposta",
                  icon: Users,
                  color: "border-emerald-300",
                },
                {
                  id: "productEnd",
                  title: "Saída · concluído",
                  sub: "Encaminhar para atendente",
                  detail: "Notificar equipe com dados do interesse",
                  icon: MessageSquare,
                  color: "border-indigo-300",
                },
                {
                  id: "quoteEnd",
                  title: "Saída · concluído",
                  sub: "Enviar orçamento para equipe",
                  detail: "Repassar produtos e valor informado",
                  icon: MessageSquare,
                  color: "border-indigo-300",
                },
                {
                  id: "condition",
                  title: "Condição · roteamento",
                  sub: "Verificar última resposta",
                  detail: "Produto · orçamento · encerrar/atendente",
                  icon: ClipboardList,
                  color: "border-violet-300",
                },
              ] as const
            ).map((node) => {
              const Icon = node.icon;
              return (
                <div
                  key={node.id}
                  onPointerDown={(event) => {
                    const rect = event.currentTarget.parentElement?.getBoundingClientRect();
                    if (!rect) return;
                    event.preventDefault();
                    setDraggingNode({
                      id: node.id,
                      dx: event.clientX - rect.left - nodePositions[node.id].x,
                      dy: event.clientY - rect.top - nodePositions[node.id].y,
                    });
                  }}
                  className={
                    "absolute z-10 w-[220px] cursor-grab select-none rounded-xl border-2 bg-white p-3 shadow-md active:cursor-grabbing " +
                    node.color
                  }
                  style={{ left: nodePositions[node.id].x, top: nodePositions[node.id].y }}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      {node.title}
                    </span>
                    <GripVertical className="ml-auto h-3.5 w-3.5 text-slate-300" />
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-900">{node.sub}</div>
                  <p className="mt-1 text-[9px] leading-relaxed text-slate-500">{node.detail}</p>
                  {node.id === "menu" ? (
                    <div className="mt-2 grid grid-cols-1 gap-1">
                      {paths.map((path) => (
                        <button
                          key={path.id}
                          type="button"
                          onPointerDown={(event) => event.stopPropagation()}
                          onClick={() => beginSimulation(path.id)}
                          className={
                            "rounded-md border px-2 py-1.5 text-left text-[9px] font-bold " +
                            tones[path.tone]
                          }
                        >
                          {path.title}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  {node.id === "products" || node.id === "quote" || node.id === "human" ? (
                    <button
                      type="button"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={() => beginSimulation(node.id)}
                      className="mt-2 rounded-md bg-slate-900 px-2 py-1 text-[9px] font-semibold text-white"
                    >
                      Simular este caminho
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Executar demonstração do fluxo</h3>
            </div>
            <p className="mt-1 text-[10px] text-slate-500">
              Escolha uma saída e avance nó por nó para visualizar a conversa simulada.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSimulation("idle");
              setStep(0);
            }}
            className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-600"
          >
            Reiniciar
          </button>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {paths.map((path) => (
            <button
              key={path.id}
              type="button"
              onClick={() => beginSimulation(path.id)}
              className={
                "rounded-xl border p-3 text-left transition " +
                (selectedPath === path.id && simulation !== "idle"
                  ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100"
                  : "border-slate-200 hover:border-slate-300")
              }
            >
              <div className="text-[9px] font-bold text-slate-400">CAMINHO {path.n}</div>
              <div className="mt-1 text-xs font-bold text-slate-800">{path.title}</div>
              <div className="mt-1 text-[9px] text-slate-500">{path.fields}</div>
            </button>
          ))}
        </div>
        {simulation === "idle" ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
            Selecione um caminho acima ou clique em uma opção no menu do diagrama para iniciar.
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[9px] font-bold tracking-wider text-emerald-700">
                  SIMULAÇÃO · {selected.title.toUpperCase()}
                </div>
                <div className="mt-1 text-xs font-bold text-slate-900">
                  {simulation === "done"
                    ? "Percurso demonstrado até o fim"
                    : "Etapa " + (step + 1) + " de " + simulationSteps.length}
                </div>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-[9px] font-bold text-emerald-700">
                {simulation === "done" ? "CONCLUÍDO" : "EM EXECUÇÃO"}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{
                  width:
                    ((step + (simulation === "done" ? 1 : 0)) / simulationSteps.length) * 100 + "%",
                }}
              />
            </div>
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-emerald-100 bg-white p-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">
                {Math.min(step + 1, simulationSteps.length)}
              </div>
              <div>
                <div className="text-[9px] font-bold uppercase text-slate-400">Nó atual</div>
                <div className="mt-1 text-xs font-bold text-slate-900">
                  {simulationSteps[Math.min(step, simulationSteps.length - 1)]}
                </div>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-600">
                  {step === 0
                    ? "O gatilho reconhece uma mensagem recebida e inicia o percurso."
                    : step === 1
                      ? "O fluxo aguarda o intervalo configurado antes de enviar o menu."
                      : step === 2
                        ? "O cliente recebe a saudação e as três opções de atendimento."
                        : selectedPath === "products"
                          ? "O assistente entende a necessidade, coleta o produto desejado e prepara o encaminhamento."
                          : selectedPath === "quote"
                            ? "O assistente reúne os produtos e a faixa de orçamento para revisão e transferência."
                            : "O assistente geral interpreta a resposta e aplica as condições de roteamento."}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={simulation === "done"}
                onClick={advanceSimulation}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-[10px] font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {simulation === "done"
                  ? "Demonstração concluída"
                  : step === simulationSteps.length - 1
                    ? "Finalizar demonstração"
                    : "Avançar para próximo nó"}
              </button>
              <span className="text-[9px] text-slate-500">
                A demonstração não envia mensagens reais.
              </span>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="text-xs font-bold text-slate-900">Detalhes e dados coletados</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {paths.map((path) => (
            <div key={path.id} className="rounded-xl border border-slate-200 p-3">
              <div className="text-[10px] font-bold text-slate-800">{path.title}</div>
              <p className="mt-2 text-[10px] leading-relaxed text-slate-600">{path.objective}</p>
              <div className="mt-2 rounded-lg bg-slate-50 p-2 text-[9px] text-slate-600">
                <strong>Campos:</strong> {path.fields}
              </div>
              <div className="mt-2 rounded-lg bg-emerald-50 p-2 text-[9px] text-emerald-800">
                {path.finish}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-[9px] font-bold uppercase text-slate-500">
            Mensagens de contingência do arquivo
          </div>
          <p className="mt-1 text-[10px] text-slate-700">
            Erro/limite: “Ops! Algo deu errado por aqui. 😅 Já estamos verificando o ocorrido. 🔍
            Por favor, tente novamente em alguns instantes. ⏳”
          </p>
          <p className="mt-1 text-[10px] text-slate-700">
            Timeout: “Olá! Ainda tem interesse no que conversamos? Se precisar ajustar algo ou tirar
            alguma dúvida, é só me chamar! 🙌”
          </p>
        </div>
      </section>
    </div>
  );
}
function AdminPage() {
  const {
    authReady,
    user,
    isAdmin,
    adminChecked,
    signInWithGoogle,
    signInWithEmail,
    resetPassword,
    logout,
  } = useAuth();

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // The admin dashboard uses route paths for its sections, not URL fragments.
  // Remove stale fragments (for example, /admin#orcamento) so the page always
  // opens at the dashboard root without jumping to an obsolete anchor.
  useEffect(() => {
    if (location.pathname === "/admin" && window.location.hash) {
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    }
  }, [location.pathname, location.search]);

  const currentPathSegment = useMemo(() => {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts.length >= 2 && parts[0] === "admin") {
      return parts[1]?.toLowerCase() || "";
    }
    return "";
  }, [location.pathname]);

  const activeSection: AdminSection = useMemo(() => {
    if (!currentPathSegment) return "overview";
    return PATH_TO_ADMIN_SECTION[currentPathSegment] || "overview";
  }, [currentPathSegment]);

  const changeSection = useCallback(
    (sec: AdminSection) => {
      const slug = ADMIN_SECTION_PATHS[sec];
      void navigate({ to: `/admin/${slug}` as string });
      setMobileSidebarOpen(false);
    },
    [navigate],
  );

  const setActiveSection = changeSection;
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Database entities
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [productCategories, setProductCategories] = useState<ProductCategoryRecord[]>([]);
  const [productSubView, setProductSubView] = useState<
    "products" | "categories" | "quick" | "feed" | "banners"
  >("products");
  const [quickProdName, setQuickProdName] = useState("");
  const [quickProdCategory, setQuickProdCategory] = useState("");
  const [quickProdPrice, setQuickProdPrice] = useState("");
  const [quickProdImage, setQuickProdImage] = useState("");
  const catalogFeedUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/catalogo-feed.xml`
      : "/catalogo-feed.xml";
  const [newCategoryName, setNewCategoryName] = useState("");
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [lia, setLia] = useState<LiaConfig>(DEFAULT_LIA);
  const [bio, setBio] = useState<BioConfig>(DEFAULT_BIO);
  const [footerSettings, setFooterSettings] = useState<FooterSettings>(DEFAULT_FOOTER_SETTINGS);
  const [catalogSettings, setCatalogSettings] = useState<CatalogSettings>(DEFAULT_CATALOG_SETTINGS);
  const [banners, setBanners] = useState<BannerRecord[]>([]);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerDraft, setBannerDraft] = useState<BannerInput>({
    title: "",
    subtitle: "",
    image: "",
    buttonLabel: "Saiba mais",
    buttonUrl: "",
    active: true,
    order: 0,
  });
  const [bannerUploading, setBannerUploading] = useState(false);
  const [bannerImageSourceTab, setBannerImageSourceTab] = useState<"file" | "url">("file");

  const [dataLoading, setDataLoading] = useState(false);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [savingAction, setSavingAction] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Products state & filters
  const [prodSearch, setProdSearch] = useState("");
  const [prodFilterCat, setProdFilterCat] = useState("all");
  const [prodSort, setProdSort] = useState<"recent" | "name" | "price_asc" | "price_desc">(
    "recent",
  );
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodCat, setProdCat] = useState("construcao");
  const [prodPrice, setProdPrice] = useState("");
  const [prodOldPrice, setProdOldPrice] = useState("");
  const [prodBadge, setProdBadge] = useState("Oferta");
  const [prodImage, setProdImage] = useState("/uploads/download.png");
  const [prodDesc, setProdDesc] = useState("");

  // Quotes filters
  const [quoteSearch, setQuoteSearch] = useState("");
  const [quoteFilterStatus, setQuoteFilterStatus] = useState<"all" | QuoteStatus>("all");

  // Messages filters & selected view
  const [msgSearch, setMsgSearch] = useState("");
  const [msgFilterStatus, setMsgFilterStatus] = useState<"all" | MessageStatus>("all");
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);

  // Lia live AI chat preview
  const [liaPreviewInput, setLiaPreviewInput] = useState("");
  const [liaPreviewLoading, setLiaPreviewLoading] = useState(false);
  const [liaPreviewMessages, setLiaPreviewMessages] = useState<
    { sender: "ai" | "user"; text: string; isError?: boolean }[]
  >([]);
  const liaPreviewEndRef = useRef<HTMLDivElement>(null);

  // Newsletter filter
  const [subSearch, setSubSearch] = useState("");

  // WhaLink generator
  const [whaNumber, setWhaNumber] = useState("");
  const [whaMessage, setWhaMessage] = useState("");
  const [whaCopied, setWhaCopied] = useState(false);

  // Admin team form
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [showNewAdminPassword, setShowNewAdminPassword] = useState(false);

  // Testimonials state
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [testimonialDeleteId, setTestimonialDeleteId] = useState<string | null>(null);
  const [testimonialDialogOpen, setTestimonialDialogOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [testiName, setTestiName] = useState("");
  const [testiRole, setTestiRole] = useState("");
  const [testiInitial, setTestiInitial] = useState("");
  const [testiContent, setTestiContent] = useState("");
  const [testiRating, setTestiRating] = useState(5);

  const handleOpenNewTestimonial = () => {
    setEditingTestimonial(null);
    setTestiName("");
    setTestiRole("");
    setTestiInitial("");
    setTestiContent("");
    setTestiRating(5);
    setTestimonialDialogOpen(true);
  };

  const handleOpenEditTestimonial = (t: Testimonial) => {
    setEditingTestimonial(t);
    setTestiName(t.name);
    setTestiRole(t.role);
    setTestiInitial(t.initial);
    setTestiContent(t.content);
    setTestiRating(t.rating);
    setTestimonialDialogOpen(true);
  };

  const handleSaveTestimonial = async () => {
    if (!testiName.trim() || !testiContent.trim()) {
      showToast("Preencha o nome e o depoimento do cliente.", "error");
      return;
    }
    setSavingAction(true);
    try {
      if (editingTestimonial) {
        await updateTestimonialInDb(editingTestimonial.id, {
          name: testiName,
          role: testiRole,
          initial: testiInitial || testiName.charAt(0).toUpperCase(),
          content: testiContent,
          rating: testiRating,
        });
        showToast("Avaliação atualizada com sucesso!");
      } else {
        await createTestimonialInDb({
          name: testiName,
          role: testiRole,
          initial: testiInitial || testiName.charAt(0).toUpperCase(),
          content: testiContent,
          rating: testiRating,
        });
        showToast("Avaliação cadastrada com sucesso!");
      }
      setTestimonialDialogOpen(false);
      const updated = await fetchTestimonials();
      const mapped = updated.map(dbTestimonialToStoreTestimonial);
      setTestimonials(mapped);
      saveStoredTestimonials(mapped);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Erro ao salvar avaliação", "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteTestimonial = async () => {
    if (!testimonialDeleteId) return;
    setSavingAction(true);
    try {
      await deleteTestimonialInDb(testimonialDeleteId);
      setTestimonials((current) => {
        const updated = current.filter((item) => item.id !== testimonialDeleteId);
        saveStoredTestimonials(updated);
        return updated;
      });
      setTestimonialDeleteId(null);
      showToast("Avaliação excluída com sucesso!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Erro ao excluir avaliação", "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleSeedDefaultTestimonials = async () => {
    setSavingAction(true);
    try {
      await seedDefaultTestimonialsInDb();
      showToast("Avaliações padrão carregadas!");
      const updated = await fetchTestimonials();
      const mapped = updated.map(dbTestimonialToStoreTestimonial);
      setTestimonials(mapped);
      saveStoredTestimonials(mapped);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Erro ao carregar avaliações padrão", "error");
    } finally {
      setSavingAction(false);
    }
  };

  // Bio card media (minimized drawer per link)
  const [expandedBioMediaId, setExpandedBioMediaId] = useState<string | null>(null);
  const [bioMediaModeById, setBioMediaModeById] = useState<Record<string, "map" | "image">>({});
  const [bioMapDraftById, setBioMapDraftById] = useState<Record<string, string>>({});
  const [bioImageDraftById, setBioImageDraftById] = useState<Record<string, string>>({});
  const [bioMediaErrorById, setBioMediaErrorById] = useState<Record<string, string>>({});
  const [bioMediaBusyId, setBioMediaBusyId] = useState<string | null>(null);
  const [bioIconBusyId, setBioIconBusyId] = useState<string | null>(null);
  const [bioIconErrorById, setBioIconErrorById] = useState<Record<string, string>>({});
  const [bioDirty, setBioDirty] = useState(false);
  const previewListRef = useRef<HTMLDivElement | null>(null);
  const [previewDrag, setPreviewDrag] = useState<{
    fromIdx: number;
    insertSlot: number;
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
    active: boolean;
    label: string;
  } | null>(null);
  const previewDragRef = useRef(previewDrag);
  previewDragRef.current = previewDrag;

  const updateBioState = useCallback((next: BioConfig) => {
    setBio(next);
    setBioDirty(true);
  }, []);

  const showToast = useCallback((text: string, type: "success" | "error" = "success") => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAllData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [
        prods,
        cats,
        qts,
        msgs,
        subs,
        liaCfg,
        bioCfg,
        footerCfg,
        catalogCfg,
        adminList,
        testiList,
      ] = await Promise.all([
        fetchProducts(),
        fetchProductCategories(),
        fetchQuotes(),
        fetchContactMessages(),
        fetchSubscribers(),
        fetchLiaSettings(),
        fetchBioSettings(),
        fetchFooterSettings(),
        fetchCatalogSettings(),
        fetchAdmins(),
        fetchTestimonials(),
      ]);
      setProducts(prods);
      setProductCategories(cats);
      setQuotes(qts);
      setMessages(msgs);
      setSubscribers(subs);
      setLia(liaCfg);
      setBio(bioCfg);
      setFooterSettings(footerCfg);
      setCatalogSettings(catalogCfg);
      void fetchBanners()
        .then(setBanners)
        .catch((error) => console.error("Erro ao carregar banners no painel:", error));
      setBioDirty(false);
      setAdmins(adminList);
      const mappedTesti = testiList.map(dbTestimonialToStoreTestimonial);
      setTestimonials(mappedTesti);
      saveStoredTestimonials(mappedTesti);
      setInitialLoaded(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao carregar dados do banco.";
      showToast(msg, "error");
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authReady && user && adminChecked && isAdmin) {
      void loadAllData();
    }
  }, [authReady, user, adminChecked, isAdmin, loadAllData]);

  const handleSaveCatalogSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAction(true);
    try {
      await saveCatalogSettingsInDb(catalogSettings);
      showToast("Banners e destaques do catálogo salvos!");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Não foi possível salvar os banners.",
        "error",
      );
    } finally {
      setSavingAction(false);
    }
  };

  const resetBannerDraft = () => {
    setEditingBannerId(null);
    setBannerDraft({
      title: "",
      subtitle: "",
      image: "",
      buttonLabel: "Saiba mais",
      buttonUrl: "",
      active: true,
      order: banners.length,
    });
    setBannerImageSourceTab("file");
  };

  const handleBannerImageUpload = async (file?: File) => {
    if (!file) return;
    setBannerUploading(true);
    try {
      const dataUrl = await compressBannerFileToDataUrl(file);
      setBannerDraft((v) => ({ ...v, image: dataUrl }));
      showToast("Imagem do banner carregada do dispositivo com sucesso!");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Não foi possível carregar a imagem do banner.",
        "error",
      );
    } finally {
      setBannerUploading(false);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerDraft.image.trim()) {
      showToast("Carregue uma imagem do seu dispositivo para o banner.", "error");
      return;
    }
    setSavingAction(true);
    try {
      if (editingBannerId) {
        await updateBannerInDb(editingBannerId, bannerDraft);
        showToast("Banner atualizado com sucesso!");
      } else {
        await createBannerInDb({ ...bannerDraft, order: banners.length });
        showToast("Banner criado com sucesso!");
      }
      setBanners(await fetchBanners());
      resetBannerDraft();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Não foi possível salvar o banner.", "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleEditBanner = (banner: BannerRecord) => {
    setEditingBannerId(banner.id);
    setBannerDraft({
      title: banner.title,
      subtitle: banner.subtitle,
      image: banner.image,
      buttonLabel: banner.buttonLabel,
      buttonUrl: banner.buttonUrl,
      active: banner.active,
      order: banner.order,
    });
    setBannerImageSourceTab(banner.image.startsWith("data:") ? "file" : "file");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteBanner = async (banner: BannerRecord) => {
    if (!window.confirm(`Excluir o banner "${banner.title}"? Essa ação não pode ser desfeita.`))
      return;
    try {
      await deleteBannerInDb(banner.id);
      setBanners(await fetchBanners());
      if (editingBannerId === banner.id) resetBannerDraft();
      showToast("Banner excluído.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Não foi possível excluir o banner.", "error");
    }
  };

  const handleToggleBanner = async (banner: BannerRecord) => {
    try {
      await updateBannerInDb(banner.id, { ...banner, active: !banner.active });
      setBanners(await fetchBanners());
      showToast(banner.active ? "Banner desativado." : "Banner ativado.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Não foi possível alterar o banner.", "error");
    }
  };

  const handleMoveBanner = async (banner: BannerRecord, direction: -1 | 1) => {
    const ordered = [...banners].sort((a, b) => a.order - b.order);
    const index = ordered.findIndex((item) => item.id === banner.id);
    const target = ordered[index + direction];
    if (!target) return;
    try {
      await Promise.all([
        updateBannerInDb(banner.id, { ...banner, order: target.order }),
        updateBannerInDb(target.id, { ...target, order: banner.order }),
      ]);
      setBanners(await fetchBanners());
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Não foi possível reordenar os banners.",
        "error",
      );
    }
  };

  const translateAuthError = (err: unknown): string => {
    if (!(err instanceof Error)) return "Erro ao autenticar. Tente novamente.";
    const msg = err.message;
    if (msg.includes("auth/invalid-credential") || msg.includes("auth/wrong-password")) {
      return "E-mail ou senha incorretos. Verifique suas credenciais.";
    }
    if (msg.includes("auth/user-not-found")) {
      return "Nenhum usuário encontrado com este e-mail.";
    }
    if (msg.includes("auth/email-already-in-use")) {
      return "Este e-mail já possui uma conta cadastrada. Faça login.";
    }
    if (msg.includes("auth/weak-password")) {
      return "Senha muito fraca. Escolha uma senha com no mínimo 6 caracteres.";
    }
    if (msg.includes("auth/invalid-email")) {
      return "Formato de e-mail inválido.";
    }
    if (msg.includes("auth/popup-closed-by-user")) {
      return "A janela de login do Google foi fechada antes de concluir.";
    }
    if (msg.includes("auth/operation-not-allowed")) {
      return "Login por e-mail e senha não está ativado no Firebase. Ative em Authentication > Método de login > E-mail/senha.";
    }
    if (msg.includes("auth/too-many-requests")) {
      return "Muitas tentativas sem sucesso. Aguarde alguns instantes ou redefina sua senha.";
    }
    return msg;
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setAuthError("Informe seu e-mail e sua senha para entrar.");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithEmail(loginEmail, loginPassword);
      const fbUser = cred?.user;
      if (fbUser) {
        const allowed = await checkIsUserAdmin(
          fbUser.uid,
          fbUser.email,
          fbUser.emailVerified,
          fbUser.providerData.map((p) => p.email),
        );
        if (!allowed) {
          await logout();
          setAuthError(
            `Usuário não permitido: A conta (${fbUser.email || loginEmail}) não possui autorização para acessar o painel administrativo.`,
          );
          return;
        }
      }
    } catch (err) {
      setAuthError(translateAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = forgotPasswordEmail.trim() || loginEmail.trim();
    if (!target) {
      showToast("Informe o e-mail para receber as instruções.", "error");
      return;
    }
    setForgotPasswordLoading(true);
    try {
      await resetPassword(target);
      showToast(
        `Link para redefinir senha enviado para ${target}! Verifique sua caixa de entrada.`,
      );
      setForgotPasswordOpen(false);
    } catch (err) {
      showToast(translateAuthError(err), "error");
    } finally {
      setForgotPasswordLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithGoogle();
      const fbUser = cred?.user;
      if (fbUser) {
        const googleEmail = fbUser.providerData.find(
          (provider) => provider.providerId === "google.com" && provider.email,
        )?.email;
        const verified = fbUser.emailVerified || Boolean(googleEmail);
        const allowed = await checkIsUserAdmin(
          fbUser.uid,
          fbUser.email ?? googleEmail,
          verified,
          fbUser.providerData.map((p) => p.email),
        );
        if (!allowed) {
          await logout();
          setAuthError(
            `Usuário não permitido: A conta Google (${fbUser.email || "conectada"}) não possui autorização de administrador.`,
          );
          return;
        }
      }
    } catch (err) {
      setAuthError(translateAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao sair.";
      showToast(msg, "error");
    }
  };

  // Products handlers
  const resetProductForm = () => {
    setEditingProdId(null);
    setProdName("");
    setProdCat(productCategories[0]?.id || "");
    setProdPrice("");
    setProdOldPrice("");
    setProdBadge("Oferta");
    setProdImage("/uploads/download.png");
    setProdDesc("");
  };

  const openNewProductModal = () => {
    resetProductForm();
    setProductDialogOpen(true);
  };

  const openEditProductModal = (p: DbProduct) => {
    setEditingProdId(p.id);
    setProdName(p.name);
    setProdCat(p.category);
    setProdPrice(p.price);
    setProdOldPrice(p.oldPrice);
    setProdBadge(p.badge);
    setProdImage(p.image || "/uploads/download.png");
    setProdDesc(p.desc);
    setProductDialogOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodPrice.trim() || !prodCat) {
      showToast("Cadastre e selecione uma categoria antes de salvar o produto.", "error");
      return;
    }
    setSavingAction(true);
    try {
      if (editingProdId !== null) {
        await updateProductInDb(editingProdId, {
          name: prodName,
          category: prodCat,
          price: prodPrice,
          oldPrice: prodOldPrice,
          badge: prodBadge,
          image: prodImage || "/uploads/download.png",
          desc: prodDesc,
        });
        showToast("Produto atualizado com sucesso!");
      } else {
        await createProductInDb({
          name: prodName,
          category: prodCat,
          price: prodPrice,
          oldPrice: prodOldPrice,
          badge: prodBadge || "Novo",
          image: prodImage || "/uploads/download.png",
          desc: prodDesc || "Produto de qualidade garantida.",
        });
        showToast("Produto cadastrado com sucesso!");
      }
      setProductDialogOpen(false);
      resetProductForm();
      const prods = await fetchProducts();
      setProducts(prods);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao salvar produto.";
      showToast(msg, "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleDuplicateProduct = async (p: DbProduct) => {
    setSavingAction(true);
    try {
      await createProductInDb({
        name: `${p.name} (Cópia)`,
        category: p.category,
        price: p.price,
        oldPrice: p.oldPrice,
        badge: p.badge || "Novo",
        image: p.image || "/uploads/download.png",
        desc: p.desc,
      });
      const prods = await fetchProducts();
      setProducts(prods);
      showToast("Produto duplicado no catálogo.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao duplicar produto.";
      showToast(msg, "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setSavingAction(true);
    try {
      await deleteProductInDb(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (editingProdId === id) resetProductForm();
      showToast("Produto removido do catálogo.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao remover produto.";
      showToast(msg, "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleSeedProducts = async () => {
    setSavingAction(true);
    try {
      await seedDefaultProductsInDb();
      const prods = await fetchProducts();
      setProducts(prods);
      showToast("Catálogo inicial importado com sucesso!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao importar catálogo.";
      showToast(msg, "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleQuickProductImage = async (file?: File) => {
    if (!file) return;
    try {
      setQuickProdImage(await compressImageFileToDataUrl(file));
      showToast("Imagem carregada e otimizada.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Não foi possível carregar a imagem.",
        "error",
      );
    }
  };

  const resetQuickProductForm = () => {
    setQuickProdName("");
    setQuickProdCategory(productCategories[0]?.id || "");
    setQuickProdPrice("");
    setQuickProdImage("");
  };

  const handleQuickProductSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickProdName.trim() || !quickProdCategory || !quickProdPrice.trim()) {
      showToast("Preencha nome, categoria e preço do produto.", "error");
      return;
    }
    setSavingAction(true);
    try {
      await createProductInDb({
        name: quickProdName.trim(),
        category: quickProdCategory,
        price: quickProdPrice,
        oldPrice: "",
        badge: "Novo",
        image: quickProdImage || "/uploads/download.png",
        desc: "",
      });
      setProducts(await fetchProducts());
      resetQuickProductForm();
      showToast("Produto cadastrado com sucesso!");
      setProductSubView("products");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Erro ao cadastrar produto.", "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleCreateProductCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setSavingAction(true);
    try {
      await createProductCategoryInDb(newCategoryName);
      setProductCategories(await fetchProductCategories());
      setNewCategoryName("");
      showToast("Categoria cadastrada com sucesso!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Erro ao cadastrar categoria.", "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteProductCategory = async (category: ProductCategoryRecord) => {
    if (products.some((product) => product.category === category.id)) {
      showToast(
        "Esta categoria possui produtos. Reclassifique os produtos antes de excluí-la.",
        "error",
      );
      return;
    }
    setSavingAction(true);
    try {
      await deleteProductCategoryInDb(category.id);
      setProductCategories(await fetchProductCategories());
      if (prodFilterCat === category.id) setProdFilterCat("all");
      showToast("Categoria excluída.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Erro ao excluir categoria.", "error");
    } finally {
      setSavingAction(false);
    }
  };

  // Quotes handlers
  const handleQuoteStatus = async (id: string, status: QuoteStatus) => {
    try {
      await updateQuoteStatus(id, status);
      setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
      showToast("Status do orçamento atualizado.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao atualizar status.";
      showToast(msg, "error");
    }
  };

  const handleDeleteQuote = async (id: string) => {
    try {
      await deleteQuoteInDb(id);
      setQuotes((prev) => prev.filter((q) => q.id !== id));
      showToast("Orçamento excluído.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao excluir orçamento.";
      showToast(msg, "error");
    }
  };

  // Messages handlers
  const handleMessageStatus = async (id: string, status: MessageStatus) => {
    try {
      await updateContactMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      showToast("Status da mensagem atualizado.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao atualizar mensagem.";
      showToast(msg, "error");
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      await deleteContactMessageInDb(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedMessageId === id) setSelectedMessageId(null);
      showToast("Mensagem excluída.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao excluir mensagem.";
      showToast(msg, "error");
    }
  };

  // Lia handlers & live test simulator
  const handleSaveLia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lia.name.trim() || !lia.subtitle.trim() || !lia.greeting.trim()) {
      showToast("Preencha o nome, a especialidade e a saudação da assistente.", "error");
      return;
    }
    const incompleteRule = lia.customQA.find((qa) => !qa.keyword.trim() || !qa.response.trim());
    if (incompleteRule) {
      showToast("Complete ou exclua todas as regras sem palavra-chave ou resposta.", "error");
      return;
    }
    const normalizedKeywords = lia.customQA.flatMap((qa) =>
      qa.keyword
        .split(/[,;|]/)
        .map((term) => term.trim().toLocaleLowerCase("pt-BR"))
        .filter(Boolean),
    );
    if (new Set(normalizedKeywords).size !== normalizedKeywords.length) {
      showToast("Há palavras-chave repetidas. Revise as regras antes de salvar.", "error");
      return;
    }
    setSavingAction(true);
    try {
      await saveLiaSettingsInDb(lia);
      showToast("Configurações da IA Lia salvas!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao salvar IA Lia.";
      showToast(msg, "error");
    } finally {
      setSavingAction(false);
    }
  };

  const resetLiaPreviewChat = () => {
    if (liaPreviewLoading) return;
    setLiaPreviewMessages([]);
    setLiaPreviewInput("");
  };

  const sendLiaPreviewMessage = async (inputText: string) => {
    const trimmed = inputText.trim();
    if (!trimmed || liaPreviewLoading) return;

    const greetingText = lia.greeting || DEFAULT_LIA.greeting;
    const baseHistory =
      liaPreviewMessages.length > 0
        ? liaPreviewMessages
        : [{ sender: "ai" as const, text: greetingText }];
    const nextHistory = [...baseHistory, { sender: "user" as const, text: trimmed }];

    setLiaPreviewMessages(nextHistory);
    setLiaPreviewInput("");
    setLiaPreviewLoading(true);
    window.setTimeout(() => {
      liaPreviewEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);

    try {
      const apiMessages = nextHistory
        .filter((m) => !m.isError)
        .slice(-12)
        .map((m) => ({
          role: m.sender === "user" ? ("user" as const) : ("assistant" as const),
          text: m.text,
        }));

      const response = await fetch("/api/lia-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setLiaPreviewMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text:
              data.error ||
              "Não foi possível obter resposta da Lia neste momento. Tente novamente.",
            isError: true,
          },
        ]);
        return;
      }

      setLiaPreviewMessages((prev) => [...prev, { sender: "ai", text: data.reply as string }]);
    } catch {
      setLiaPreviewMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Erro de conexão ao consultar a IA da Lia. Verifique sua internet e tente novamente.",
          isError: true,
        },
      ]);
    } finally {
      setLiaPreviewLoading(false);
      window.setTimeout(() => {
        liaPreviewEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  };

  const handleSaveFooterSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAction(true);
    try {
      const formatted: FooterSettings = {
        ...footerSettings,
        phone: formatBrazilPhone(footerSettings.phone),
        whatsappPhone: formatBrazilPhone(footerSettings.whatsappPhone),
      };
      setFooterSettings(formatted);
      await saveFooterSettingsInDb(formatted);
      showToast("Informações do rodapé atualizadas com sucesso!");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Erro ao salvar as informações do rodapé.",
        "error",
      );
    } finally {
      setSavingAction(false);
    }
  };

  // Bio handlers
  const saveBioChanges = async () => {
    setSavingAction(true);
    try {
      await saveBioSettingsInDb(bio);
      setBioDirty(false);
      showToast("Página /bio atualizada!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao salvar página /bio.";
      showToast(msg, "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleSaveBio = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveBioChanges();
  };

  const renderPreviewLinkIcon = (lnk: BioConfig["links"][number]) => {
    const safeIconImg = sanitizeIconImageSrc(lnk.iconImage);
    if (safeIconImg) {
      return (
        <img
          src={safeIconImg}
          alt=""
          draggable={false}
          referrerPolicy="no-referrer"
          className="h-3.5 w-3.5 object-contain rounded-xs"
        />
      );
    }
    switch (lnk.icon) {
      case "Palette":
        return <Palette className="h-3 w-3" />;
      case "MessageCircle":
        return <WhatsAppIcon className="h-3 w-3" />;
      case "Package":
        return <Package className="h-3 w-3" />;
      case "Calculator":
        return <Calculator className="h-3 w-3" />;
      case "Instagram":
        return <Instagram className="h-3 w-3" />;
      case "MapPin":
        return <MapPin className="h-3 w-3" />;
      case "ExternalLink":
        return <ExternalLink className="h-3 w-3" />;
      case "Sparkles":
      default:
        return <Sparkles className="h-3 w-3" />;
    }
  };

  const moveBioLink = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= bio.links.length) return;
    const copy = [...bio.links];
    const current = copy[idx];
    const swap = copy[targetIdx];
    if (!current || !swap) return;
    copy[idx] = swap;
    copy[targetIdx] = current;
    updateBioState({ ...bio, links: copy });
  };

  const moveBioLinkToIndex = useCallback(
    (fromIdx: number, toIdx: number) => {
      if (
        fromIdx === toIdx ||
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= bio.links.length ||
        toIdx >= bio.links.length
      ) {
        return;
      }
      const copy = [...bio.links];
      const [moved] = copy.splice(fromIdx, 1);
      if (!moved) return;
      copy.splice(toIdx, 0, moved);
      updateBioState({ ...bio, links: copy });
    },
    [bio, updateBioState],
  );

  const moveBioLinkToIndexRef = useRef(moveBioLinkToIndex);
  moveBioLinkToIndexRef.current = moveBioLinkToIndex;
  const bioLinksCountRef = useRef(bio.links.length);
  bioLinksCountRef.current = bio.links.length;

  const isPreviewDragging = previewDrag !== null;

  useEffect(() => {
    if (!isPreviewDragging) return;

    const handlePointerMove = (ev: PointerEvent) => {
      const current = previewDragRef.current;
      if (!current) return;

      const dist = Math.hypot(ev.clientX - current.startX, ev.clientY - current.startY);
      const isActive = current.active || dist >= 5;

      let nextSlot = bioLinksCountRef.current;
      const container = previewListRef.current;
      if (container) {
        const items = Array.from(
          container.querySelectorAll<HTMLElement>("[data-preview-slot-idx]"),
        );
        for (let i = 0; i < items.length; i++) {
          const el = items[i];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const midpoint = rect.top + rect.height / 2;
          if (ev.clientY < midpoint) {
            nextSlot = i;
            break;
          }
        }
      }

      if (isActive) {
        document.body.style.userSelect = "none";
      }

      setPreviewDrag((prev) =>
        prev
          ? {
              ...prev,
              active: isActive,
              currentX: ev.clientX,
              currentY: ev.clientY,
              insertSlot: isActive ? nextSlot : prev.insertSlot,
            }
          : null,
      );
    };

    const handlePointerUp = () => {
      const current = previewDragRef.current;
      document.body.style.userSelect = "";
      if (current?.active) {
        const { fromIdx, insertSlot } = current;
        if (insertSlot !== fromIdx && insertSlot !== fromIdx + 1) {
          const targetIdx = insertSlot > fromIdx ? insertSlot - 1 : insertSlot;
          moveBioLinkToIndexRef.current(fromIdx, targetIdx);
        }
      }
      setPreviewDrag(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [isPreviewDragging]);

  const handlePreviewPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number,
    lnk: BioConfig["links"][number],
  ) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const label =
      lnk.type === "divider"
        ? lnk.label.trim()
          ? `Linha: ${lnk.label.trim()}`
          : "Linha / Espaçamento"
        : lnk.label || "Botão";
    setPreviewDrag({
      fromIdx: idx,
      insertSlot: idx,
      startX: e.clientX,
      startY: e.clientY,
      currentX: e.clientX,
      currentY: e.clientY,
      active: false,
      label,
    });
  };

  // Newsletter handlers
  const handleDeleteSubscriber = async (id: string) => {
    try {
      await deleteSubscriberInDb(id);
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      showToast("Inscrito removido.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao remover inscrito.";
      showToast(msg, "error");
    }
  };

  const handleCopySubscribers = async () => {
    if (subscribers.length === 0) return;
    try {
      await navigator.clipboard.writeText(subscribers.map((s) => s.email).join(", "));
      showToast(`${subscribers.length} e-mail(s) copiados!`);
    } catch {
      showToast("Não foi possível copiar os e-mails.", "error");
    }
  };

  // Admins handlers
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newAdminEmail.trim().toLowerCase();
    const password = newAdminPassword.trim();

    if (!email) {
      showToast("Informe o e-mail do novo administrador.", "error");
      return;
    }
    if (!password || password.length < 6) {
      showToast("A senha deve conter no mínimo 6 caracteres.", "error");
      return;
    }

    setSavingAction(true);
    try {
      // Create user in Firebase Auth using isolated secondary app instance so current admin session remains active
      const tempApp = initializeApp(firebaseConfig, `TempAdminApp_${Date.now()}`);
      const tempAuth = getAuth(tempApp);
      let createdUid = "";
      try {
        const cred = await createUserWithEmailAndPassword(tempAuth, email, password);
        createdUid = cred.user.uid;
      } finally {
        await authSignOut(tempAuth).catch(() => {});
        await deleteApp(tempApp).catch(() => {});
      }

      await addAdminInDb({
        uid: createdUid,
        email,
        name: email.split("@")[0] || "Administrador",
      });

      setNewAdminEmail("");
      setNewAdminPassword("");
      const updated = await fetchAdmins();
      setAdmins(updated);
      showToast(`Conta de administrador criada com sucesso para ${email}!`);
    } catch (err) {
      let msg = "Erro ao criar conta de administrador.";
      if (err instanceof Error) {
        if (err.message.includes("auth/email-already-in-use")) {
          msg = "Este e-mail já possui uma conta no Firebase Auth.";
        } else if (err.message.includes("auth/weak-password")) {
          msg = "Senha fraca. Escolha uma senha com no mínimo 6 caracteres.";
        } else if (err.message.includes("auth/invalid-email")) {
          msg = "Formato de e-mail inválido.";
        } else if (err.message.includes("auth/operation-not-allowed")) {
          msg =
            "Criação por e-mail e senha desativada no Firebase. Ative o provedor E-mail/senha em Authentication > Sign-in method no Console do Firebase.";
        } else {
          msg = err.message;
        }
      }
      showToast(msg, "error");
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteAdmin = async (uid: string) => {
    if (user && uid === user.uid) {
      showToast("Você não pode remover seu próprio acesso.", "error");
      return;
    }
    try {
      await deleteAdminInDb(uid);
      setAdmins((prev) => prev.filter((a) => a.uid !== uid));
      showToast("Administrador removido.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao remover administrador.";
      showToast(msg, "error");
    }
  };

  // Computed metrics & filtered lists
  const pendingQuotesCount = useMemo(
    () => quotes.filter((q) => q.status === "pending").length,
    [quotes],
  );
  const unreadMessagesCount = useMemo(
    () => messages.filter((m) => m.status === "unread").length,
    [messages],
  );
  const totalQuotePipeline = useMemo(
    () =>
      quotes
        .filter((q) => q.status !== "cancelled")
        .reduce((acc, q) => acc + (q.totalEstimate || 0), 0),
    [quotes],
  );

  const categoryChartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const key of Object.keys(CATEGORY_LABELS)) {
      counts.set(key, 0);
    }
    for (const p of products) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([key, total]) => ({
      category: CATEGORY_LABELS[key] ?? key,
      total,
    }));
  }, [products]);

  const quoteStatusBreakdown = useMemo(() => {
    const statuses: QuoteStatus[] = ["pending", "contacted", "completed", "cancelled"];
    return statuses.map((s) => {
      const matching = quotes.filter((q) => q.status === s);
      return {
        status: s,
        label: QUOTE_STATUS_LABELS[s],
        count: matching.length,
        totalValue: matching.reduce((acc, q) => acc + (q.totalEstimate || 0), 0),
      };
    });
  }, [quotes]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchCat = prodFilterCat === "all" || p.category === prodFilterCat;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.badge.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
    if (prodSort === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (prodSort === "price_asc") {
      return [...list].sort((a, b) => a.priceNum - b.priceNum);
    }
    if (prodSort === "price_desc") {
      return [...list].sort((a, b) => b.priceNum - a.priceNum);
    }
    return list;
  }, [products, prodSearch, prodFilterCat, prodSort]);

  const filteredQuotes = useMemo(() => {
    const q = quoteSearch.trim().toLowerCase();
    return quotes.filter((item) => {
      const matchStatus = quoteFilterStatus === "all" || item.status === quoteFilterStatus;
      const matchText =
        !q ||
        item.clientName.toLowerCase().includes(q) ||
        item.clientPhone.toLowerCase().includes(q) ||
        item.clientAddress.toLowerCase().includes(q) ||
        item.itemsText.toLowerCase().includes(q);
      return matchStatus && matchText;
    });
  }, [quotes, quoteSearch, quoteFilterStatus]);

  const filteredQuotesTotal = useMemo(
    () => filteredQuotes.reduce((acc, q) => acc + (q.totalEstimate || 0), 0),
    [filteredQuotes],
  );

  const filteredMessages = useMemo(() => {
    const q = msgSearch.trim().toLowerCase();
    return messages.filter((m) => {
      const matchStatus = msgFilterStatus === "all" || m.status === msgFilterStatus;
      const matchText =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.contact.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q);
      return matchStatus && matchText;
    });
  }, [messages, msgSearch, msgFilterStatus]);

  const selectedMessage = useMemo(
    () => filteredMessages.find((m) => m.id === selectedMessageId) ?? filteredMessages[0] ?? null,
    [filteredMessages, selectedMessageId],
  );

  const filteredSubscribers = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    return subscribers.filter((s) => !q || s.email.toLowerCase().includes(q));
  }, [subscribers, subSearch]);

  // Auth loading state
  if (!authReady || (user && !adminChecked)) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 font-sans">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <p className="text-sm font-medium">Verificando sessão administrativa...</p>
        </div>
      </div>
    );
  }

  // Sign-in gate
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 font-sans">
        <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <img
              src={logoImg}
              alt="NS Aparecida"
              className="h-11 w-11 rounded-xl object-contain border border-slate-200"
            />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 font-[family-name:var(--font-display)]">
                NS Aparecida Home Center
              </h1>
              <p className="text-xs text-slate-500 font-medium">Console Administrativo</p>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight font-[family-name:var(--font-display)]">
              Acesso ao Painel
            </h2>
            <p className="text-xs text-slate-500">
              Entre com seu e-mail e senha cadastrados ou autentique-se pelo Google.
            </p>
          </div>

          {authError && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-xs p-3.5 rounded-xl flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <div className="space-y-0.5">
                <p className="font-bold text-red-900">
                  {authError.includes("Usuário não permitido")
                    ? "Usuário Não Permitido"
                    : "Acesso negado"}
                </p>
                <p className="leading-relaxed">{authError}</p>
              </div>
            </div>
          )}

          {/* Form: Email & Password */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">E-mail</label>
              <div className="relative">
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  className="bg-slate-50 border-slate-200 pl-9"
                />
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Senha</label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotPasswordEmail(loginEmail);
                    setForgotPasswordOpen(true);
                  }}
                  className="text-[11px] font-medium text-orange-600 hover:text-orange-700 hover:underline"
                >
                  Esqueceu a senha?
                </button>
              </div>
              <div className="relative">
                <Input
                  type={showLoginPassword ? "text" : "password"}
                  placeholder="Sua senha"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className="bg-slate-50 border-slate-200 pl-9 pr-10"
                />
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  tabIndex={-1}
                >
                  {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={authLoading}
              className="w-full bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold py-5 rounded-xl gap-2 text-sm shadow-md shadow-orange-500/25 transition cursor-pointer"
            >
              {authLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              Entrar no Painel
            </Button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <span className="relative bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              ou
            </span>
          </div>

          {/* Google Button */}
          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleLogin}
            disabled={authLoading}
            className="w-full border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold py-5 rounded-xl gap-2 text-sm"
          >
            {authLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            Entrar pelo Google
          </Button>

          <p className="text-center text-[11px] text-slate-400">
            Acesso restrito. Novas contas só podem ser criadas por um administrador autorizado.
          </p>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link
              to="/"
              className="hover:text-slate-900 inline-flex items-center gap-1.5 font-medium"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Voltar para a loja
            </Link>
            <Link to="/bio" className="hover:text-slate-900 font-medium">
              Página /bio
            </Link>
          </div>
        </div>

        {/* Forgot password dialog */}
        <Dialog open={forgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-slate-900">
                Redefinir Senha
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSendPasswordReset} className="space-y-4 pt-2">
              <p className="text-xs text-slate-600">
                Digite o e-mail cadastrado. Um link seguro será enviado para você redefinir sua
                senha.
              </p>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">E-mail</label>
                <Input
                  type="email"
                  value={forgotPasswordEmail}
                  onChange={(e) => setForgotPasswordEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                />
              </div>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setForgotPasswordOpen(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={forgotPasswordLoading}
                  className="gap-2 bg-orange-500 hover:bg-orange-600 text-white"
                >
                  {forgotPasswordLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Enviar link
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Unauthorized user gate: Usuário Não Permitido
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 font-sans">
        <div className="w-full max-w-md bg-white border border-red-200 rounded-3xl p-6 sm:p-8 shadow-xl shadow-red-500/5 space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <ShieldAlert className="h-9 w-9" />
          </div>

          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-red-700">
              Acesso Não Autorizado
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight font-[family-name:var(--font-display)]">
              Usuário Não Permitido
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              A conta <strong className="text-slate-800 font-mono">{user.email}</strong> não possui
              permissão de administrador neste painel.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs text-slate-600 space-y-1.5">
            <p className="font-bold text-slate-800">Por que estou vendo isso?</p>
            <p>
              O acesso a este painel é restrito a administradores cadastrados. Solicite ao
              administrador principal ({PRIMARY_ADMIN_EMAIL}) a liberação da sua conta.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            <Button
              onClick={handleLogout}
              className="w-full bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold rounded-xl py-5 gap-2 text-sm shadow-md shadow-orange-500/20 cursor-pointer"
            >
              <LogOut className="h-4 w-4" /> Sair e tentar com outra conta
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl py-5"
            >
              <Link to="/">Voltar para o site da loja</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: {
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number | undefined;
  }[] = [
    { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
    { id: "products", label: "Produtos", icon: Package, count: products.length },
    { id: "banners", label: "Banners", icon: ImagePlus, count: banners.length },
    {
      id: "quotes",
      label: "Orçamentos",
      icon: ClipboardList,
      count: pendingQuotesCount > 0 ? pendingQuotesCount : undefined,
    },
    {
      id: "messages",
      label: "Mensagens",
      icon: MessageSquare,
      count: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
    },
    { id: "lia", label: "IA Lia", icon: Bot },
    { id: "bio", label: "Página /bio", icon: Sparkles },
    { id: "whalink", label: "WhaLink", icon: WhatsAppIcon },
    { id: "testimonials", label: "Avaliações", icon: Star, count: testimonials.length },
    { id: "newsletter", label: "Newsletter", icon: Mail, count: subscribers.length },
    { id: "admins", label: "Administradores", icon: Users },
    { id: "automation", label: "Automação", icon: Sparkles },
    { id: "siteSettings", label: "Configurações do Site", icon: Globe },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center gap-3 border-b border-slate-200 shrink-0">
        <img
          src={logoImg}
          alt="NS Aparecida"
          className="h-8 w-8 rounded-md object-contain border border-slate-200"
        />
        <span className="font-bold text-sm tracking-tight text-slate-900 whitespace-nowrap font-[family-name:var(--font-display)]">
          NS Aparecida
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <Link
              key={item.id}
              to={`/admin/${ADMIN_SECTION_PATHS[item.id]}` as string}
              onClick={() => {
                setMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === "number" && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    active ? "text-white/90" : "text-slate-400"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-3 shrink-0">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {user.displayName || "Administrador"}
          </p>
          <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="flex-1 border-slate-200 text-slate-700 hover:bg-slate-100 text-xs h-8 whitespace-nowrap"
          >
            <Link to="/bio" target="_blank">
              Ver /bio
            </Link>
          </Button>
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="border-slate-200 text-red-600 hover:bg-red-50 hover:border-red-200 text-xs h-8 gap-1 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" /> Sair
          </Button>
        </div>
      </div>
    </div>
  );

  // Compute savings preview for product modal
  const modalPriceNum = parsePriceToNumber(prodPrice);
  const modalOldPriceNum = parsePriceToNumber(prodOldPrice);
  const modalDiscountPct =
    modalOldPriceNum > modalPriceNum && modalPriceNum > 0
      ? Math.round(((modalOldPriceNum - modalPriceNum) / modalOldPriceNum) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans">
      {/* Toast notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 border text-sm font-medium ${
            toast.type === "error"
              ? "bg-red-600 text-white border-red-700"
              : "bg-slate-900 text-white border-slate-800"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-white border-r border-slate-200 sticky top-0 h-screen shrink-0">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white border-r border-slate-200 h-full z-10">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-4 right-3 p-1.5 text-slate-500 hover:text-slate-900"
              aria-label="Fechar menu"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
              aria-label="Abrir navegação"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 hidden sm:inline">Painel Admin</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-bold text-slate-900 truncate font-[family-name:var(--font-display)]">
                {SECTION_LABELS[activeSection]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              onClick={() => void loadAllData()}
              disabled={dataLoading}
              variant="outline"
              size="sm"
              className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 gap-1.5 text-xs whitespace-nowrap"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </Button>
            {activeSection === "products" ? (
              <Button
                onClick={openNewProductModal}
                size="sm"
                className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 text-xs font-semibold whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" /> Novo Produto
              </Button>
            ) : (
              <Button
                asChild
                size="sm"
                variant="outline"
                className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 gap-1.5 text-xs whitespace-nowrap"
              >
                <Link to="/">
                  <Globe className="h-3.5 w-3.5" /> Ver Site
                </Link>
              </Button>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto space-y-8">
          {/* Initial Loading Skeleton */}
          {!initialLoaded && dataLoading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse"
                  />
                ))}
              </div>
              <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          ) : null}

          {/* AUTOMATION: VISUAL WHATSAPP FLOW */}
          {activeSection === "automation" && <WhatsAppAutomationFlow />}

          {/* SITE SETTINGS: FOOTER AND WHATSAPP */}
          {activeSection === "siteSettings" && (
            <form
              onSubmit={handleSaveFooterSettings}
              className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-6"
            >
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Informações do site e WhatsApp
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Edite os dados de atendimento e o número oficial do WhatsApp. O número será
                  aplicado aos atalhos e contatos comerciais do site após salvar.
                </p>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Endereço da Loja</label>
                <Textarea
                  rows={2}
                  value={footerSettings.address}
                  onChange={(e) =>
                    setFooterSettings({ ...footerSettings, address: e.target.value })
                  }
                  maxLength={250}
                  required
                  className="bg-slate-50 border-slate-200"
                  placeholder="Endereço completo da loja"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Horário de Funcionamento
                </label>
                <Textarea
                  rows={2}
                  value={footerSettings.hours}
                  onChange={(e) => setFooterSettings({ ...footerSettings, hours: e.target.value })}
                  maxLength={180}
                  required
                  className="bg-slate-50 border-slate-200"
                  placeholder="Ex.: Seg a Sex: 08:00 - 18:00"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">E-mail Comercial</label>
                <Input
                  type="email"
                  value={footerSettings.email}
                  onChange={(e) => setFooterSettings({ ...footerSettings, email: e.target.value })}
                  maxLength={160}
                  required
                  className="bg-slate-50 border-slate-200"
                  placeholder="contato@sualoja.com.br"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Telefone / WhatsApp</label>
                <Input
                  type="tel"
                  value={formatBrazilPhone(footerSettings.phone)}
                  onChange={(e) =>
                    setFooterSettings({
                      ...footerSettings,
                      phone: formatBrazilPhone(e.target.value),
                    })
                  }
                  maxLength={15}
                  required
                  className="bg-slate-50 border-slate-200"
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <label className="text-xs font-bold text-slate-800">
                  Número oficial do WhatsApp
                </label>
                <Input
                  type="tel"
                  value={formatBrazilPhone(footerSettings.whatsappPhone)}
                  onChange={(e) =>
                    setFooterSettings({
                      ...footerSettings,
                      whatsappPhone: formatBrazilPhone(e.target.value),
                    })
                  }
                  maxLength={15}
                  className="border-emerald-200 bg-white"
                  placeholder="(11) 99999-9999"
                />
                <p className="text-xs leading-relaxed text-slate-600">
                  O número é formatado automaticamente como <strong>(xx) xxxxx-xxxx</strong>. O DDI
                  do Brasil (+55) é adicionado automaticamente nos links do WhatsApp em todo o site.
                </p>
              </div>

              <div className="space-y-4 rounded-xl border border-orange-200 bg-orange-50/50 p-4 sm:p-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Faixa laranja do topo do site
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Personalize as frases exibidas na barra superior da página inicial. Deixe em
                    branco qualquer campo que quiser ocultar.
                  </p>
                </div>

                {/* Live preview */}
                <div className="rounded-lg overflow-hidden border border-orange-300/60">
                  <div className="bg-primary text-primary-foreground text-xs py-2 px-3 text-center font-medium flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                    {footerSettings.topBarText1.trim() && <span>{footerSettings.topBarText1}</span>}
                    {footerSettings.topBarText1.trim() && footerSettings.topBarText2.trim() && (
                      <span className="opacity-70">|</span>
                    )}
                    {footerSettings.topBarText2.trim() && <span>{footerSettings.topBarText2}</span>}
                    {(footerSettings.topBarText1.trim() || footerSettings.topBarText2.trim()) &&
                      footerSettings.topBarLinkLabel.trim() && (
                        <span className="opacity-70">|</span>
                      )}
                    {footerSettings.topBarLinkLabel.trim() && (
                      <span className="underline">{footerSettings.topBarLinkLabel}</span>
                    )}
                    {!footerSettings.topBarText1.trim() &&
                      !footerSettings.topBarText2.trim() &&
                      !footerSettings.topBarLinkLabel.trim() && (
                        <span className="opacity-80 italic">
                          Faixa oculta (nenhum texto preenchido)
                        </span>
                      )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Primeira frase</label>
                  <Input
                    value={footerSettings.topBarText1}
                    onChange={(e) =>
                      setFooterSettings({ ...footerSettings, topBarText1: e.target.value })
                    }
                    maxLength={160}
                    className="bg-white border-orange-200"
                    placeholder="Entrega rápida em toda a região para compras acima de R$ 300"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Segunda frase</label>
                  <Input
                    value={footerSettings.topBarText2}
                    onChange={(e) =>
                      setFooterSettings({ ...footerSettings, topBarText2: e.target.value })
                    }
                    maxLength={160}
                    className="bg-white border-orange-200"
                    placeholder="Parcele suas compras em até 10x sem juros no cartão"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Texto do link (leva para /contato)
                  </label>
                  <Input
                    value={footerSettings.topBarLinkLabel}
                    onChange={(e) =>
                      setFooterSettings({ ...footerSettings, topBarLinkLabel: e.target.value })
                    }
                    maxLength={60}
                    className="bg-white border-orange-200"
                    placeholder="Fale Conosco"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" disabled={savingAction} className="gap-2 font-semibold">
                  {savingAction ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Salvar configurações do site
                </Button>
              </div>
            </form>
          )}

          {/* INDEPENDENT BANNER MANAGER */}
          {activeSection === "banners" && (
            <div className="min-w-0 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      {editingBannerId ? "Editar banner" : "Criar novo banner"}
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm text-slate-500">
                      Cadastre quantos banners quiser. Os banners ativos aparecem em um carrossel na
                      página de Produtos.
                    </p>
                  </div>
                  {editingBannerId && (
                    <Button type="button" variant="outline" onClick={resetBannerDraft}>
                      Cancelar edição
                    </Button>
                  )}
                </div>
                <form onSubmit={handleSaveBanner} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        Título do banner
                      </label>
                      <Input
                        value={bannerDraft.title}
                        maxLength={120}
                        required
                        onChange={(e) => setBannerDraft((v) => ({ ...v, title: e.target.value }))}
                        placeholder="Ex.: Tudo para sua reforma"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">Texto do botão</label>
                      <Input
                        value={bannerDraft.buttonLabel}
                        maxLength={60}
                        onChange={(e) =>
                          setBannerDraft((v) => ({ ...v, buttonLabel: e.target.value }))
                        }
                        placeholder="Ex.: Conferir ofertas"
                      />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-xs font-semibold text-slate-700">Texto de apoio</label>
                      <Textarea
                        value={bannerDraft.subtitle}
                        maxLength={300}
                        rows={2}
                        onChange={(e) =>
                          setBannerDraft((v) => ({ ...v, subtitle: e.target.value }))
                        }
                        placeholder="Uma frase curta para acompanhar o banner."
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                          Imagem do Banner
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setBannerImageSourceTab((prev) => (prev === "file" ? "url" : "file"))
                          }
                          className="text-xs font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
                        >
                          {bannerImageSourceTab === "file"
                            ? "Ou digitar link/URL externa"
                            : "Ou carregar arquivo do dispositivo"}
                        </button>
                      </div>

                      {bannerImageSourceTab === "file" ? (
                        <div className="space-y-3">
                          {bannerDraft.image ? (
                            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
                              <img
                                src={bannerDraft.image}
                                alt="Prévia do banner"
                                className="h-44 sm:h-56 w-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end justify-between p-4">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 px-3 py-1 text-xs font-semibold text-white shadow">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Imagem carregada do seu dispositivo
                                </span>
                                <div className="flex items-center gap-2">
                                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow transition hover:bg-slate-100 active:scale-95">
                                    <Upload className="h-3.5 w-3.5 text-emerald-700" />
                                    Trocar imagem
                                    <input
                                      type="file"
                                      accept="image/png,image/jpeg,image/webp"
                                      className="sr-only"
                                      disabled={bannerUploading}
                                      onChange={(e) => {
                                        void handleBannerImageUpload(e.target.files?.[0]);
                                        e.currentTarget.value = "";
                                      }}
                                    />
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => setBannerDraft((v) => ({ ...v, image: "" }))}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white shadow transition hover:bg-red-700 active:scale-95"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Remover
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <label
                              className={`group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition cursor-pointer ${
                                bannerUploading
                                  ? "border-emerald-400 bg-emerald-50/70"
                                  : "border-slate-300 bg-slate-50/60 hover:border-emerald-500 hover:bg-emerald-50/30"
                              }`}
                            >
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="sr-only"
                                disabled={bannerUploading}
                                onChange={(e) => {
                                  void handleBannerImageUpload(e.target.files?.[0]);
                                  e.currentTarget.value = "";
                                }}
                              />
                              {bannerUploading ? (
                                <div className="flex flex-col items-center gap-2 py-4">
                                  <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
                                  <p className="text-sm font-bold text-emerald-900">
                                    Otimizando imagem do banner...
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    Ajustando resolução para carregamento rápido
                                  </p>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center gap-2 py-3">
                                  <div className="rounded-full bg-emerald-100 p-3.5 text-emerald-700 transition group-hover:scale-110 shadow-sm">
                                    <Upload className="h-7 w-7" />
                                  </div>
                                  <span className="text-sm font-bold text-slate-800">
                                    Clique aqui para escolher a imagem do seu celular ou computador
                                  </span>
                                  <span className="text-xs text-slate-500 max-w-md">
                                    Fotos no formato JPG, PNG ou WebP. Não precisa hospedar nem
                                    digitar URL — o sistema compacta e salva diretamente!
                                  </span>
                                  <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                                    <Sparkles className="h-3 w-3" />
                                    Upload direto do dispositivo
                                  </span>
                                </div>
                              )}
                            </label>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Input
                            value={bannerDraft.image}
                            maxLength={150000}
                            onChange={(e) =>
                              setBannerDraft((v) => ({ ...v, image: e.target.value }))
                            }
                            placeholder="https://exemplo.com/imagem-do-banner.jpg"
                          />
                          <p className="text-[11px] text-slate-500">
                            Cole o endereço direto de uma imagem hospedada publicamente na web.
                          </p>
                          {bannerDraft.image && (
                            <div className="relative mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                              <img
                                src={bannerDraft.image}
                                alt="Prévia do banner por URL"
                                className="h-44 w-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-xs font-semibold text-slate-700">
                        Link do botão (opcional)
                      </label>
                      <Input
                        value={bannerDraft.buttonUrl}
                        maxLength={1000}
                        onChange={(e) =>
                          setBannerDraft((v) => ({ ...v, buttonUrl: e.target.value }))
                        }
                        placeholder="https://... ou /produtos"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={bannerDraft.active}
                        onChange={(e) =>
                          setBannerDraft((v) => ({ ...v, active: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      Publicar banner imediatamente
                    </label>
                    <Button type="submit" disabled={savingAction} className="gap-2">
                      {savingAction ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      {editingBannerId ? "Salvar alterações" : "Criar banner"}
                    </Button>
                  </div>
                </form>
              </div>

              <section className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Banners cadastrados</h2>
                    <p className="text-sm text-slate-500">
                      {banners.length} banner(s) · {banners.filter((item) => item.active).length}{" "}
                      ativo(s)
                    </p>
                  </div>
                </div>
                {banners.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <ImagePlus className="mx-auto h-9 w-9 text-slate-300" />
                    <p className="mt-3 font-bold text-slate-800">Nenhum banner cadastrado</p>
                    <p className="mt-1 text-sm text-slate-500">
                      Crie o primeiro banner usando o formulário acima.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-2">
                    {[...banners]
                      .sort((a, b) => a.order - b.order)
                      .map((banner, index) => (
                        <article
                          key={banner.id}
                          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                        >
                          <div className="relative h-40 bg-slate-100">
                            <img
                              src={banner.image}
                              alt={banner.title}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                            <span
                              className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${banner.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}
                            >
                              {banner.active ? "ATIVO" : "INATIVO"}
                            </span>
                            <span className="absolute right-3 top-3 rounded-full bg-slate-950/70 px-2.5 py-1 text-[10px] font-bold text-white">
                              #{index + 1}
                            </span>
                          </div>
                          <div className="space-y-3 p-4">
                            <div>
                              <h3 className="font-bold text-slate-900">{banner.title}</h3>
                              {banner.subtitle && (
                                <p className="mt-1 text-sm text-slate-500 line-clamp-2">
                                  {banner.subtitle}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditBanner(banner)}
                              >
                                <Edit3 className="mr-1.5 h-3.5 w-3.5" /> Editar
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => void handleToggleBanner(banner)}
                              >
                                {banner.active ? "Desativar" : "Ativar"}
                              </Button>
                              <div className="ml-auto flex items-center gap-1">
                                <Button
                                  size="icon"
                                  variant="outline"
                                  disabled={index === 0}
                                  aria-label="Mover banner para cima"
                                  onClick={() => void handleMoveBanner(banner, -1)}
                                >
                                  <ArrowUp className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="outline"
                                  disabled={index === banners.length - 1}
                                  aria-label="Mover banner para baixo"
                                  onClick={() => void handleMoveBanner(banner, 1)}
                                >
                                  <ArrowDown className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="outline"
                                  className="text-red-600 hover:bg-red-50"
                                  aria-label="Excluir banner"
                                  onClick={() => void handleDeleteBanner(banner)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* SECTION 1: OVERVIEW */}
          {activeSection === "overview" && (initialLoaded || !dataLoading) && (
            <div className="space-y-8">
              {/* 4-column flat KPI strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                <div className="p-5 space-y-1.5">
                  <p className="text-xs font-medium text-slate-500">Produtos no Catálogo</p>
                  <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                    {products.length}
                  </p>
                  <p className="text-xs text-slate-500">
                    Distribuídos em {Object.keys(CATEGORY_LABELS).length} departamentos
                  </p>
                </div>

                <div className="p-5 space-y-1.5">
                  <p className="text-xs font-medium text-slate-500">Orçamentos Pendentes</p>
                  <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                    {pendingQuotesCount}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    De {quotes.length} solicitações registradas
                  </p>
                </div>

                <div className="p-5 space-y-1.5">
                  <p className="text-xs font-medium text-slate-500">Valor em Orçamentos</p>
                  <p className="text-2xl font-bold text-primary font-mono tabular-nums">
                    {formatNumberToBRL(totalQuotePipeline)}
                  </p>
                  <p className="text-xs text-slate-500">Excluindo orçamentos cancelados</p>
                </div>

                <div className="p-5 space-y-1.5">
                  <p className="text-xs font-medium text-slate-500">Mensagens & Newsletter</p>
                  <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                    {unreadMessagesCount}{" "}
                    <span className="text-sm font-normal text-slate-400">
                      / {subscribers.length}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">Mensagens não lidas · Inscritos ativos</p>
                </div>
              </div>

              {/* Analytics + Funnel */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 font-[family-name:var(--font-display)]">
                        Produtos por Departamento
                      </h2>
                      <p className="text-xs text-slate-500">
                        Cobertura atual do catálogo salvo no Firestore
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection("products")}
                      className="text-xs font-semibold text-primary hover:underline whitespace-nowrap"
                    >
                      Gerenciar catálogo
                    </button>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={categoryChartData}
                        margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="category"
                          tick={{ fontSize: 11, fill: "#64748b" }}
                          axisLine={{ stroke: "#e2e8f0" }}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 11, fill: "#64748b" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: "#f8fafc" }}
                          contentStyle={{
                            backgroundColor: "#ffffff",
                            borderColor: "#e2e8f0",
                            borderRadius: "8px",
                            fontSize: "12px",
                          }}
                        />
                        <Bar
                          dataKey="total"
                          name="Produtos"
                          fill="#ea580c"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={44}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 font-[family-name:var(--font-display)]">
                        Funil de Orçamentos
                      </h2>
                      <p className="text-xs text-slate-500">
                        Distribuição por etapa de atendimento
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection("quotes")}
                      className="text-xs font-semibold text-primary hover:underline whitespace-nowrap"
                    >
                      Ver todos
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {quoteStatusBreakdown.map((row) => {
                      const pct =
                        quotes.length > 0 ? Math.round((row.count / quotes.length) * 100) : 0;
                      return (
                        <div key={row.status} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <QuoteStatusIndicator status={row.status} />
                            <span className="font-mono tabular-nums text-slate-700 font-medium">
                              {row.count} ({formatNumberToBRL(row.totalValue)})
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Recent Quotes & Recent Messages */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 font-[family-name:var(--font-display)]">
                      Últimos Orçamentos
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection("quotes")}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Abrir fila
                    </button>
                  </div>
                  {quotes.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      Nenhum orçamento recebido até o momento.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {quotes.slice(0, 5).map((q) => (
                        <div
                          key={q.id}
                          className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {q.clientName}
                            </p>
                            <p className="text-xs text-slate-500 truncate tabular-nums">
                              {q.clientPhone} &middot; {formatDateShortPt(q.createdAtMs)}
                            </p>
                          </div>
                          <div className="text-right shrink-0 space-y-0.5">
                            <p className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                              {q.totalEstimate > 0
                                ? formatNumberToBRL(q.totalEstimate)
                                : "Sob consulta"}
                            </p>
                            <QuoteStatusIndicator status={q.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 font-[family-name:var(--font-display)]">
                      Mensagens Recentes
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection("messages")}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Abrir caixa de entrada
                    </button>
                  </div>
                  {messages.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      Nenhuma mensagem de contato recebida.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {messages.slice(0, 5).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setSelectedMessageId(m.id);
                            setActiveSection("messages");
                          }}
                          className="w-full text-left px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {m.name}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {m.subject} &middot; {formatDateShortPt(m.createdAtMs)}
                            </p>
                          </div>
                          <div className="shrink-0">
                            <MessageStatusIndicator status={m.status} />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: PRODUCTS */}
          {activeSection === "products" && (
            <div className="min-w-0 space-y-4 sm:space-y-6">
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-3 [scrollbar-width:thin] sm:flex-wrap">
                <Button
                  type="button"
                  size="sm"
                  variant={productSubView === "products" ? "default" : "outline"}
                  onClick={() => setProductSubView("products")}
                >
                  Produtos
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={productSubView === "quick" ? "default" : "outline"}
                  onClick={() => {
                    resetQuickProductForm();
                    setProductSubView("quick");
                  }}
                >
                  Cadastro rápido
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={productSubView === "categories" ? "default" : "outline"}
                  onClick={() => setProductSubView("categories")}
                >
                  Categorias
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={productSubView === "banners" ? "default" : "outline"}
                  onClick={() => setProductSubView("banners")}
                >
                  Destaques do catálogo
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={productSubView === "feed" ? "default" : "outline"}
                  onClick={() => setProductSubView("feed")}
                >
                  Feed XML
                </Button>
              </div>
              {productSubView === "banners" ? (
                <form onSubmit={handleSaveCatalogSettings} className="max-w-5xl space-y-6">
                  <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Chamada principal do catálogo
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Edite o título, texto, imagem e chamada exibidos no topo da página Produtos.
                      </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-semibold text-slate-700">
                          Título principal
                        </label>
                        <Input
                          value={catalogSettings.heroTitle}
                          maxLength={120}
                          onChange={(e) =>
                            setCatalogSettings({ ...catalogSettings, heroTitle: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-semibold text-slate-700">
                          Texto de apoio
                        </label>
                        <Textarea
                          value={catalogSettings.heroSubtitle}
                          maxLength={500}
                          rows={3}
                          onChange={(e) =>
                            setCatalogSettings({ ...catalogSettings, heroSubtitle: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Texto pequeno / etiqueta
                        </label>
                        <Input
                          value={catalogSettings.heroBadge}
                          maxLength={80}
                          onChange={(e) =>
                            setCatalogSettings({ ...catalogSettings, heroBadge: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Texto do botão
                        </label>
                        <Input
                          value={catalogSettings.heroButtonLabel}
                          maxLength={60}
                          onChange={(e) =>
                            setCatalogSettings({
                              ...catalogSettings,
                              heroButtonLabel: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2 sm:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="text-xs font-semibold text-slate-700">
                            Imagem do banner principal
                          </label>
                          <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition active:scale-95">
                            <Upload className="h-3.5 w-3.5 text-emerald-700" />
                            Carregar do dispositivo
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="sr-only"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                try {
                                  const dataUrl = await compressBannerFileToDataUrl(file);
                                  setCatalogSettings((prev) => ({
                                    ...prev,
                                    heroImage: dataUrl,
                                  }));
                                  showToast("Imagem do banner principal carregada do dispositivo!");
                                } catch (err) {
                                  showToast(
                                    err instanceof Error ? err.message : "Erro ao carregar imagem.",
                                    "error",
                                  );
                                }
                                e.currentTarget.value = "";
                              }}
                            />
                          </label>
                        </div>
                        <Input
                          value={catalogSettings.heroImage}
                          maxLength={150000}
                          onChange={(e) =>
                            setCatalogSettings({ ...catalogSettings, heroImage: e.target.value })
                          }
                          placeholder="https://... ou clique em 'Carregar do dispositivo'"
                        />
                      </div>
                    </div>
                    {catalogSettings.heroImage && (
                      <div className="relative mt-2">
                        <img
                          src={catalogSettings.heroImage}
                          alt="Prévia do banner principal"
                          className="h-44 w-full rounded-xl border border-slate-200 bg-slate-100 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setCatalogSettings((prev) => ({ ...prev, heroImage: "" }))}
                          className="absolute bottom-2 right-2 rounded-lg bg-red-600/90 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-red-700"
                        >
                          Remover imagem
                        </button>
                      </div>
                    )}
                  </section>
                  <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 space-y-5">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Banners de categorias</h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Configure os três cards promocionais exibidos acima dos produtos. Use a
                        categoria cadastrada para filtrar o catálogo ao clicar.
                      </p>
                    </div>
                    {catalogSettings.promoCards.map((card, index) => (
                      <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
                        <h3 className="text-sm font-bold text-slate-800">Destaque {index + 1}</h3>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-700">Título</label>
                            <Input
                              value={card.title}
                              maxLength={80}
                              onChange={(e) =>
                                setCatalogSettings((current) => ({
                                  ...current,
                                  promoCards: current.promoCards.map((item, i) =>
                                    i === index ? { ...item, title: e.target.value } : item,
                                  ),
                                }))
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-700">
                              Descrição curta
                            </label>
                            <Input
                              value={card.description}
                              maxLength={140}
                              onChange={(e) =>
                                setCatalogSettings((current) => ({
                                  ...current,
                                  promoCards: current.promoCards.map((item, i) =>
                                    i === index ? { ...item, description: e.target.value } : item,
                                  ),
                                }))
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-700">
                              Categoria relacionada
                            </label>
                            <select
                              value={card.category}
                              onChange={(e) =>
                                setCatalogSettings((current) => ({
                                  ...current,
                                  promoCards: current.promoCards.map((item, i) =>
                                    i === index ? { ...item, category: e.target.value } : item,
                                  ),
                                }))
                              }
                              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                            >
                              {productCategories.map((category) => (
                                <option key={category.id} value={category.id}>
                                  {category.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1 sm:col-span-2">
                            <label className="text-xs font-semibold text-slate-700">
                              URL da imagem
                            </label>
                            <Input
                              value={card.image}
                              maxLength={150000}
                              onChange={(e) =>
                                setCatalogSettings((current) => ({
                                  ...current,
                                  promoCards: current.promoCards.map((item, i) =>
                                    i === index ? { ...item, image: e.target.value } : item,
                                  ),
                                }))
                              }
                              placeholder="https://..."
                            />
                          </div>
                        </div>
                        {card.image && (
                          <img
                            src={card.image}
                            alt={card.title || "Prévia do destaque"}
                            className="h-32 w-full rounded-lg border border-slate-200 bg-slate-100 object-cover"
                          />
                        )}
                      </div>
                    ))}
                  </section>
                  <div className="flex justify-end">
                    <Button type="submit" disabled={savingAction} className="gap-2">
                      {savingAction ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}{" "}
                      Salvar banners do catálogo
                    </Button>
                  </div>
                </form>
              ) : null}
              {productSubView === "feed" ? (
                <section className="w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-4 space-y-4 sm:p-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Feed XML do catálogo</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Link público atualizado automaticamente com os produtos cadastrados no painel.
                      Use este endereço para conectar seu catálogo a plataformas que aceitam feed
                      XML.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input readOnly value={catalogFeedUrl} aria-label="Endereço do feed XML" />
                    <Button
                      type="button"
                      className="shrink-0 gap-2"
                      onClick={() => {
                        void navigator.clipboard
                          .writeText(catalogFeedUrl)
                          .then(() => showToast("Link do feed XML copiado!"))
                          .catch(() => showToast("Não foi possível copiar o link.", "error"));
                      }}
                    >
                      <Copy className="h-4 w-4" /> Copiar link
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs">
                    <a
                      href="/catalogo-feed.xml"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-primary hover:underline"
                    >
                      Abrir feed XML
                    </a>
                    <span className="text-slate-500">
                      O feed inclui nome, ID, categoria, preço, descrição e imagem dos produtos.
                    </span>
                  </div>
                  <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                    Produtos adicionados, editados ou removidos no catálogo serão refletidos no feed
                    automaticamente. Imagens cadastradas como arquivos locais ou URLs públicas são
                    convertidas para endereços absolutos; imagens armazenadas como dados
                    incorporados não são exportadas no campo de imagem.
                  </p>
                </section>
              ) : null}
              {productSubView === "quick" ? (
                <form
                  onSubmit={handleQuickProductSave}
                  className="w-full min-w-0 max-w-3xl bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5"
                >
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Cadastro rápido</h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Cadastre um produto com imagem, nome, categoria e preço.
                    </p>
                  </div>
                  <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-700">
                        Imagem do produto
                      </label>
                      <label className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center hover:border-primary">
                        {quickProdImage ? (
                          <img
                            src={quickProdImage}
                            alt="Prévia do produto"
                            className="h-40 w-full object-contain"
                          />
                        ) : (
                          <>
                            <ImagePlus className="h-8 w-8 text-slate-400" />
                            <span className="text-xs font-semibold text-slate-600">
                              Carregar imagem
                            </span>
                            <span className="text-[10px] text-slate-400">JPG, PNG ou WebP</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          onChange={(e) => {
                            void handleQuickProductImage(e.target.files?.[0]);
                            e.currentTarget.value = "";
                          }}
                        />
                      </label>
                      {quickProdImage && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setQuickProdImage("")}
                          className="w-full text-xs"
                        >
                          Remover imagem
                        </Button>
                      )}
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Nome do produto
                        </label>
                        <Input
                          value={quickProdName}
                          onChange={(e) => setQuickProdName(e.target.value)}
                          placeholder="Ex.: Cimento CP II 50 kg"
                          maxLength={150}
                          required
                          className="bg-slate-50 border-slate-200"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">Categoria</label>
                        <select
                          value={quickProdCategory}
                          onChange={(e) => setQuickProdCategory(e.target.value)}
                          required
                          className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="" disabled>
                            Selecione uma categoria
                          </option>
                          {productCategories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">Preço</label>
                        <Input
                          value={quickProdPrice}
                          onChange={(e) => setQuickProdPrice(e.target.value)}
                          placeholder="Ex.: 39,90"
                          inputMode="decimal"
                          maxLength={40}
                          required
                          className="bg-slate-50 border-slate-200"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-4 sm:flex sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={resetQuickProductForm}
                      disabled={savingAction}
                      className="w-full sm:w-auto"
                    >
                      Limpar
                    </Button>
                    <Button
                      type="submit"
                      disabled={
                        savingAction ||
                        !quickProdName.trim() ||
                        !quickProdCategory ||
                        !quickProdPrice.trim()
                      }
                      className="w-full gap-2 sm:w-auto"
                    >
                      {savingAction ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}{" "}
                      Salvar produto
                    </Button>
                  </div>
                </form>
              ) : productSubView === "categories" ? (
                <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-5 space-y-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Categorias de produtos</h2>
                    <p className="text-sm text-slate-500">
                      Cadastre e organize as categorias disponíveis no formulário de produtos.
                    </p>
                  </div>
                  <form
                    onSubmit={handleCreateProductCategory}
                    className="flex flex-col sm:flex-row gap-2"
                  >
                    <Input
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="Nome da categoria (ex.: Jardinagem)"
                      required
                      className="bg-slate-50 border-slate-200"
                    />
                    <Button
                      type="submit"
                      disabled={savingAction || !newCategoryName.trim()}
                      className="gap-1.5"
                    >
                      <Plus className="h-4 w-4" /> Adicionar categoria
                    </Button>
                  </form>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                    {productCategories.map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center justify-between gap-3 px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{category.name}</p>
                          <p className="text-xs text-slate-400">
                            {products.filter((p) => p.category === category.id).length} produto(s)
                          </p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={
                            savingAction || products.some((p) => p.category === category.id)
                          }
                          onClick={() => void handleDeleteProductCategory(category)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" /> Excluir
                        </Button>
                      </div>
                    ))}
                    {productCategories.length === 0 && (
                      <p className="p-4 text-sm text-slate-500">Nenhuma categoria cadastrada.</p>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {/* Toolbar */}
                  <div className="min-w-0 bg-white border border-slate-200 rounded-xl p-3 sm:p-4 space-y-4">
                    <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div className="relative flex-1 max-w-md">
                        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <Input
                          placeholder="Buscar por nome, descrição ou etiqueta..."
                          value={prodSearch}
                          onChange={(e) => setProdSearch(e.target.value)}
                          className="pl-9 bg-slate-50 border-slate-200 text-sm"
                        />
                      </div>
                      <div className="grid min-w-0 grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
                        <select
                          value={prodSort}
                          onChange={(e) =>
                            setProdSort(
                              e.target.value as "recent" | "name" | "price_asc" | "price_desc",
                            )
                          }
                          className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none sm:w-auto"
                        >
                          <option value="recent">Ordenar: Mais recentes</option>
                          <option value="name">Ordenar: Nome A–Z</option>
                          <option value="price_asc">Ordenar: Menor preço</option>
                          <option value="price_desc">Ordenar: Maior preço</option>
                        </select>

                        {products.length === 0 && (
                          <Button
                            onClick={() => void handleSeedProducts()}
                            disabled={savingAction}
                            variant="outline"
                            size="sm"
                            className="border-slate-200 text-slate-700 gap-1.5 text-xs whitespace-nowrap"
                          >
                            <Download className="h-3.5 w-3.5" /> Importar Catálogo Inicial
                          </Button>
                        )}

                        <Button
                          onClick={openNewProductModal}
                          size="sm"
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 text-xs font-semibold sm:w-auto"
                        >
                          <Plus className="h-3.5 w-3.5" /> Cadastrar Produto
                        </Button>
                      </div>
                    </div>

                    {/* Category Segmented Filter */}
                    <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto pt-2 px-1 border-t border-slate-100 [scrollbar-width:thin]">
                      <button
                        type="button"
                        onClick={() => setProdFilterCat("all")}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                          prodFilterCat === "all"
                            ? "bg-slate-900 text-white"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        Todos ({products.length})
                      </button>
                      {productCategories.map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => setProdFilterCat(category.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${prodFilterCat === category.id ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
                        >
                          {category.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Products Table */}
                  {filteredProducts.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
                      <Package className="h-10 w-10 text-slate-300 mx-auto" />
                      <h3 className="text-base font-bold text-slate-900">
                        {products.length === 0
                          ? "Nenhum produto cadastrado no catálogo"
                          : "Nenhum produto encontrado para o filtro"}
                      </h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        {products.length === 0
                          ? "Cadastre seu primeiro item ou importe o catálogo inicial com um clique."
                          : "Limpe o campo de busca ou selecione outra categoria."}
                      </p>
                      <div className="pt-2 flex flex-wrap justify-center gap-2">
                        <Button
                          onClick={openNewProductModal}
                          size="sm"
                          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5"
                        >
                          <Plus className="h-4 w-4" /> Cadastrar Produto
                        </Button>
                        {products.length === 0 && (
                          <Button
                            onClick={() => void handleSeedProducts()}
                            disabled={savingAction}
                            variant="outline"
                            size="sm"
                            className="border-slate-200 gap-1.5"
                          >
                            <Download className="h-4 w-4" /> Importar Catálogo Inicial
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2 md:hidden">
                        {filteredProducts.map((p) => (
                          <article
                            key={p.id}
                            className="flex min-w-0 gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                          >
                            <ProductThumb src={p.image} alt={p.name} />
                            <div className="min-w-0 flex-1">
                              <p className="break-words text-sm font-semibold text-slate-900">
                                {p.name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {productCategories.find((category) => category.id === p.category)
                                  ?.name ??
                                  CATEGORY_LABELS[p.category] ??
                                  p.category}
                              </p>
                              <p className="mt-1 text-sm font-bold text-slate-900">{p.price}</p>
                              <div className="mt-2 flex flex-wrap gap-1">
                                <Button
                                  onClick={() => openEditProductModal(p)}
                                  variant="outline"
                                  size="sm"
                                  className="h-8 px-2 text-xs"
                                >
                                  <Edit3 className="mr-1 h-3.5 w-3.5" />
                                  Editar
                                </Button>
                                <Button
                                  onClick={() => void handleDuplicateProduct(p)}
                                  disabled={savingAction}
                                  variant="outline"
                                  size="sm"
                                  className="h-8 px-2 text-xs"
                                >
                                  <CopyPlus className="mr-1 h-3.5 w-3.5" />
                                  Duplicar
                                </Button>
                                <Button
                                  onClick={() => void handleDeleteProduct(p.id)}
                                  disabled={savingAction}
                                  variant="outline"
                                  size="sm"
                                  className="h-8 px-2 text-xs text-red-600"
                                >
                                  <Trash2 className="mr-1 h-3.5 w-3.5" />
                                  Excluir
                                </Button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                                <th className="py-3 px-4">Produto</th>
                                <th className="py-3 px-4">Departamento</th>
                                <th className="py-3 px-4">Etiqueta</th>
                                <th className="py-3 px-4 text-right">Preço Antigo</th>
                                <th className="py-3 px-4 text-right">Preço Atual</th>
                                <th className="py-3 px-4 text-right">Ações</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                              {filteredProducts.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="py-3 px-4">
                                    <div className="flex items-center gap-3 min-w-[220px]">
                                      <ProductThumb src={p.image} alt={p.name} />
                                      <div className="min-w-0">
                                        <p className="font-semibold text-slate-900 truncate max-w-[280px]">
                                          {p.name}
                                        </p>
                                        <p className="text-xs text-slate-500 truncate max-w-[280px]">
                                          {p.desc || "Sem descrição"}
                                        </p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                                    {productCategories.find(
                                      (category) => category.id === p.category,
                                    )?.name ??
                                      CATEGORY_LABELS[p.category] ??
                                      p.category}
                                  </td>
                                  <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                                    {p.badge || "—"}
                                  </td>
                                  <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-400 line-through whitespace-nowrap">
                                    {p.oldPrice || "—"}
                                  </td>
                                  <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                                    {p.price}
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center justify-end gap-1">
                                      <Button
                                        onClick={() => openEditProductModal(p)}
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 px-2.5 text-xs text-slate-600 hover:text-slate-900"
                                        title="Editar"
                                      >
                                        <Edit3 className="h-3.5 w-3.5" />
                                      </Button>
                                      <Button
                                        onClick={() => void handleDuplicateProduct(p)}
                                        disabled={savingAction}
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 px-2.5 text-xs text-slate-600 hover:text-slate-900"
                                        title="Duplicar"
                                      >
                                        <CopyPlus className="h-3.5 w-3.5" />
                                      </Button>
                                      <Button
                                        onClick={() => void handleDeleteProduct(p.id)}
                                        disabled={savingAction}
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 px-2.5 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                                        title="Excluir"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          )}

          {/* SECTION 3: QUOTES */}
          {activeSection === "quotes" && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
                <div className="flex flex-col md:flex-row gap-3 justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <Input
                      placeholder="Buscar cliente, telefone, endereço ou material..."
                      value={quoteSearch}
                      onChange={(e) => setQuoteSearch(e.target.value)}
                      className="pl-9 bg-slate-50 border-slate-200 text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      Total filtrado:{" "}
                      <strong className="text-slate-900">
                        {formatNumberToBRL(filteredQuotesTotal)}
                      </strong>
                    </span>
                    <Button
                      onClick={() =>
                        downloadCsv(
                          "orcamentos-ns-aparecida.csv",
                          [
                            "Cliente",
                            "Telefone",
                            "Endereço",
                            "Origem",
                            "Status",
                            "Total",
                            "Data",
                            "Itens",
                          ],
                          filteredQuotes.map((q) => [
                            q.clientName,
                            q.clientPhone,
                            q.clientAddress,
                            q.source,
                            QUOTE_STATUS_LABELS[q.status],
                            formatNumberToBRL(q.totalEstimate),
                            formatDateTimePt(q.createdAtMs),
                            q.itemsText,
                          ]),
                        )
                      }
                      disabled={filteredQuotes.length === 0}
                      variant="outline"
                      size="sm"
                      className="border-slate-200 text-slate-700 gap-1.5 text-xs whitespace-nowrap"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" /> Exportar CSV
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                  {(
                    [
                      ["all", "Todos"],
                      ["pending", "Pendentes"],
                      ["contacted", "Em Atendimento"],
                      ["completed", "Concluídos"],
                      ["cancelled", "Cancelados"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setQuoteFilterStatus(val)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        quoteFilterStatus === val
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredQuotes.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
                  <ClipboardList className="h-10 w-10 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-900">Nenhum orçamento encontrado</p>
                  <p className="text-xs text-slate-500">
                    Pedidos enviados pelo formulário rápido e pelo Montador de Orçamento aparecem
                    aqui.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredQuotes.map((q) => {
                    const waPhone = sanitizePhoneForWhatsApp(q.clientPhone);
                    const waMsg = encodeURIComponent(
                      `Olá ${q.clientName}! Recebemos seu pedido de orçamento na NS Aparecida Home Center e já estamos preparando os valores para você.`,
                    );
                    return (
                      <div
                        key={q.id}
                        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="font-bold text-slate-900 text-base">{q.clientName}</h3>
                              <QuoteStatusIndicator status={q.status} />
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Phone className="h-3.5 w-3.5 text-slate-400" />
                                {q.clientPhone}
                              </span>
                              {q.clientAddress && (
                                <>
                                  <span aria-hidden="true">&middot;</span>
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                                    {q.clientAddress}
                                  </span>
                                </>
                              )}
                              <span aria-hidden="true">&middot;</span>
                              <span>
                                {q.source === "budget_builder"
                                  ? "Montador de Orçamento"
                                  : "Formulário Rápido"}
                              </span>
                              <span aria-hidden="true">&middot;</span>
                              <span className="font-mono tabular-nums">
                                {formatDateTimePt(q.createdAtMs)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {waPhone && (
                              <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs gap-1.5 whitespace-nowrap"
                              >
                                <a
                                  href={`https://wa.me/${waPhone}?text=${waMsg}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <WhatsAppIcon className="h-3.5 w-3.5" /> Responder WhatsApp
                                </a>
                              </Button>
                            )}
                            <select
                              value={q.status}
                              onChange={(e) =>
                                void handleQuoteStatus(q.id, e.target.value as QuoteStatus)
                              }
                              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 outline-none"
                            >
                              <option value="pending">Pendente</option>
                              <option value="contacted">Em Atendimento</option>
                              <option value="completed">Concluído</option>
                              <option value="cancelled">Cancelado</option>
                            </select>
                            <Button
                              onClick={() => void handleDeleteQuote(q.id)}
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 px-2.5"
                              title="Excluir orçamento"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {q.items.length > 0 ? (
                          <div className="border-t border-slate-100 pt-4">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="text-slate-400 border-b border-slate-100">
                                  <th className="py-2 font-medium">Item</th>
                                  <th className="py-2 font-medium text-right">Qtd</th>
                                  <th className="py-2 font-medium text-right">Unitário</th>
                                  <th className="py-2 font-medium text-right">Subtotal</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {q.items.map((item, idx) => (
                                  <tr key={`${item.id}-${idx}`}>
                                    <td className="py-2 font-medium text-slate-800">{item.name}</td>
                                    <td className="py-2 text-right font-mono tabular-nums text-slate-600">
                                      {item.quantity}
                                    </td>
                                    <td className="py-2 text-right font-mono tabular-nums text-slate-600">
                                      {item.priceStr}
                                    </td>
                                    <td className="py-2 text-right font-mono tabular-nums font-semibold text-slate-900">
                                      {formatNumberToBRL(
                                        (item.priceNum || 0) * (item.quantity || 1),
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                              {q.totalEstimate > 0 && (
                                <tfoot>
                                  <tr className="border-t border-slate-200">
                                    <td colSpan={3} className="pt-3 font-semibold text-slate-600">
                                      Estimativa Total
                                    </td>
                                    <td className="pt-3 text-right font-mono tabular-nums font-bold text-sm text-primary">
                                      {formatNumberToBRL(q.totalEstimate)}
                                    </td>
                                  </tr>
                                </tfoot>
                              )}
                            </table>
                          </div>
                        ) : (
                          <div className="border-t border-slate-100 pt-3 text-sm text-slate-700 whitespace-pre-wrap">
                            {q.itemsText}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SECTION 4: MESSAGES */}
          {activeSection === "messages" && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    placeholder="Buscar remetente, assunto ou conteúdo..."
                    value={msgSearch}
                    onChange={(e) => setMsgSearch(e.target.value)}
                    className="pl-9 bg-slate-50 border-slate-200 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ["all", "Todas"],
                      ["unread", "Não lidas"],
                      ["read", "Lidas"],
                      ["replied", "Respondidas"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMsgFilterStatus(val)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        msgFilterStatus === val
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredMessages.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
                  <MessageSquare className="h-10 w-10 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-900">Nenhuma mensagem encontrada</p>
                </div>
              ) : (
                <div className="grid lg:grid-cols-12 gap-6 items-start">
                  {/* Inbox List */}
                  <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                    {filteredMessages.map((m) => {
                      const active = selectedMessage?.id === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setSelectedMessageId(m.id);
                            if (m.status === "unread") {
                              void handleMessageStatus(m.id, "read");
                            }
                          }}
                          className={`w-full text-left p-4 space-y-1.5 transition-colors ${
                            active ? "bg-slate-50" : "hover:bg-slate-50/70"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-slate-900 truncate">
                              {m.name}
                            </span>
                            <MessageStatusIndicator status={m.status} />
                          </div>
                          <p className="text-xs font-medium text-slate-700 truncate">{m.subject}</p>
                          <p className="text-xs text-slate-500 line-clamp-2">{m.message}</p>
                          <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                            {formatDateTimePt(m.createdAtMs)}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Message Reader */}
                  <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                    {selectedMessage ? (
                      <>
                        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                          <div className="space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 font-[family-name:var(--font-display)]">
                              {selectedMessage.subject}
                            </h3>
                            <p className="text-xs text-slate-500">
                              De <strong className="text-slate-800">{selectedMessage.name}</strong>{" "}
                              &middot; {selectedMessage.contact}
                              {selectedMessage.email
                                ? ` · ${selectedMessage.email}`
                                : ""} &middot;{" "}
                              <span className="font-mono tabular-nums">
                                {formatDateTimePt(selectedMessage.createdAtMs)}
                              </span>
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={selectedMessage.status}
                              onChange={(e) =>
                                void handleMessageStatus(
                                  selectedMessage.id,
                                  e.target.value as MessageStatus,
                                )
                              }
                              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 outline-none"
                            >
                              <option value="unread">Não lida</option>
                              <option value="read">Lida</option>
                              <option value="replied">Respondida</option>
                            </select>
                            <Button
                              onClick={() => void handleDeleteMessage(selectedMessage.id)}
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:bg-red-50 px-2.5"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed min-h-[140px]">
                          {selectedMessage.message}
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                          {selectedMessage.email && (
                            <Button
                              asChild
                              size="sm"
                              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 text-xs"
                            >
                              <a
                                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject}`)}`}
                                onClick={() =>
                                  void handleMessageStatus(selectedMessage.id, "replied")
                                }
                              >
                                <Reply className="h-3.5 w-3.5" /> Responder por E-mail
                              </a>
                            </Button>
                          )}
                          {sanitizePhoneForWhatsApp(selectedMessage.contact) && (
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 gap-1.5 text-xs"
                            >
                              <a
                                href={`https://wa.me/${sanitizePhoneForWhatsApp(selectedMessage.contact)}?text=${encodeURIComponent(`Olá ${selectedMessage.name}! Recebemos sua mensagem na NS Aparecida Home Center.`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() =>
                                  void handleMessageStatus(selectedMessage.id, "replied")
                                }
                              >
                                <WhatsAppIcon className="h-3.5 w-3.5" /> Responder no WhatsApp
                              </a>
                            </Button>
                          )}
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECTION 5: LIA AI */}
          {activeSection === "lia" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 via-white to-indigo-50 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">
                        Central de configuração
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-slate-900">
                        Treine e personalize a {lia.name || "Lia"}
                      </h2>
                      <p className="mt-1 max-w-2xl text-sm text-slate-600">
                        A {lia.name || "Lia"} usa inteligência artificial conectada ao seu catálogo
                        de produtos, preços, informações da loja e regras abaixo para responder
                        qualquer dúvida e enviar links diretos aos clientes.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full border border-violet-200 bg-white px-3 py-1.5 font-medium text-violet-800">
                      {products.length} produtos conectados
                    </span>
                    <span className="rounded-full border border-violet-200 bg-white px-3 py-1.5 font-medium text-violet-800">
                      {lia.quickPrompts.length}/12 sugestões
                    </span>
                    <span className="rounded-full border border-violet-200 bg-white px-3 py-1.5 font-medium text-violet-800">
                      {lia.customQA.length}/50 regras
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid items-start gap-5 xl:grid-cols-12">
                <form onSubmit={handleSaveLia} className="space-y-5 xl:col-span-7">
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                        <Bot className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Identidade e apresentação
                        </h3>
                        <p className="text-xs text-slate-500">
                          Como a assistente se apresenta ao iniciar uma conversa.
                        </p>
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Nome da assistente
                        </label>
                        <Input
                          value={lia.name}
                          maxLength={60}
                          onChange={(e) => setLia({ ...lia, name: e.target.value })}
                          required
                          placeholder="Ex.: Lia"
                          className="bg-slate-50"
                        />
                        <p className="text-right text-[10px] text-slate-400">
                          {lia.name.length}/60
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Especialidade exibida
                        </label>
                        <Input
                          value={lia.subtitle}
                          maxLength={120}
                          onChange={(e) => setLia({ ...lia, subtitle: e.target.value })}
                          required
                          placeholder="Ex.: Especialista em construção e reformas"
                          className="bg-slate-50"
                        />
                        <p className="text-right text-[10px] text-slate-400">
                          {lia.subtitle.length}/120
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-slate-700">
                          Mensagem de boas-vindas
                        </label>
                        <span className="text-[10px] text-slate-400">
                          {lia.greeting.length}/600
                        </span>
                      </div>
                      <Textarea
                        rows={4}
                        maxLength={600}
                        value={lia.greeting}
                        onChange={(e) => setLia({ ...lia, greeting: e.target.value })}
                        required
                        placeholder="Escreva como a Lia deve receber os visitantes..."
                        className="resize-y bg-slate-50"
                      />
                      <p className="text-[11px] text-slate-500">
                        Dica: diga quem ela é, em que pode ajudar e convide o cliente a explicar o
                        que precisa.
                      </p>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Base de conhecimento da empresa (IA)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Tudo que você escrever aqui ajuda a {lia.name || "Lia"} a responder
                          qualquer pergunta sobre a loja.
                        </p>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-slate-700">
                          História, políticas, entrega, pagamentos, marcas e diferenciais
                        </label>
                        <span className="text-[10px] text-slate-400">
                          {(lia.companyKnowledge ?? "").length}/4000
                        </span>
                      </div>
                      <Textarea
                        rows={7}
                        maxLength={4000}
                        value={lia.companyKnowledge ?? ""}
                        onChange={(e) => setLia({ ...lia, companyKnowledge: e.target.value })}
                        placeholder="Ex.: Trabalhamos com as marcas Suvinil, Coral, Tigre, Votoran... Fazemos entrega em até 24h na região... Parcelamos em até 10x sem juros..."
                        className="resize-y bg-slate-50 text-xs leading-relaxed"
                      />
                      <p className="text-[11px] leading-relaxed text-slate-500">
                        Os produtos cadastrados, preços, categorias, endereço, horário e WhatsApp do
                        site são enviados automaticamente para a {lia.name || "Lia"} — ela gera
                        links clicáveis para o catálogo quando o cliente pergunta sobre algum item.
                      </p>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                          <MessageSquare className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Sugestões de conversa
                          </h3>
                          <p className="text-xs text-slate-500">
                            Atalhos que aparecem para o cliente iniciar o atendimento.
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={lia.quickPrompts.length >= 12}
                        onClick={() =>
                          setLia({ ...lia, quickPrompts: [...lia.quickPrompts, "Nova pergunta"] })
                        }
                        className="gap-1.5"
                      >
                        <Plus className="h-3.5 w-3.5" /> Adicionar
                      </Button>
                    </div>
                    {lia.quickPrompts.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center">
                        <p className="text-sm font-medium text-slate-700">
                          Nenhuma sugestão cadastrada
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Adicione perguntas frequentes para facilitar o primeiro contato.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {lia.quickPrompts.map((qp, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2"
                          >
                            <span className="w-5 shrink-0 text-center text-[10px] font-bold text-slate-400">
                              {idx + 1}
                            </span>
                            <Input
                              value={qp}
                              maxLength={120}
                              onChange={(e) => {
                                const updated = [...lia.quickPrompts];
                                updated[idx] = e.target.value;
                                setLia({ ...lia, quickPrompts: updated });
                              }}
                              placeholder="Ex.: Vocês fazem entrega?"
                              className="h-9 border-0 bg-white text-xs shadow-none"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label="Remover sugestão"
                              onClick={() =>
                                setLia({
                                  ...lia,
                                  quickPrompts: lia.quickPrompts.filter((_, i) => i !== idx),
                                })
                              }
                              className="h-9 w-9 shrink-0 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="mt-3 text-[11px] text-slate-500">
                      Você pode cadastrar até 12 sugestões, com no máximo 120 caracteres cada.
                    </p>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Base de respostas personalizadas
                          </h3>
                          <p className="text-xs text-slate-500">
                            Associe termos que o cliente pode escrever a uma resposta preparada.
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={lia.customQA.length >= 50}
                        onClick={() =>
                          setLia({
                            ...lia,
                            customQA: [...lia.customQA, { keyword: "", response: "" }],
                          })
                        }
                        className="gap-1.5"
                      >
                        <Plus className="h-3.5 w-3.5" /> Nova regra
                      </Button>
                    </div>
                    <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
                      <strong>Como funciona:</strong> a Lia procura os termos cadastrados na
                      mensagem. Separe sinônimos por vírgula, por exemplo:{" "}
                      <em>frete, entrega, caminhão</em>. Quando encontrar um deles, envia a resposta
                      correspondente.
                    </div>
                    {lia.customQA.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center">
                        <p className="text-sm font-medium text-slate-700">
                          Sua base ainda está vazia
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Crie uma regra para perguntas sobre entrega, pagamento, produtos ou
                          horário.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {lia.customQA.map((qa, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4"
                          >
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                Regra {String(idx + 1).padStart(2, "0")}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setLia({
                                    ...lia,
                                    customQA: lia.customQA.filter((_, i) => i !== idx),
                                  })
                                }
                                className="h-8 gap-1.5 px-2 text-xs text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Excluir
                              </Button>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-semibold text-slate-700">
                                Palavras ou expressões que ativam a regra
                              </label>
                              <Input
                                value={qa.keyword}
                                maxLength={100}
                                onChange={(e) => {
                                  const next = lia.customQA.map((item, i) =>
                                    i === idx ? { ...item, keyword: e.target.value } : item,
                                  );
                                  setLia({ ...lia, customQA: next });
                                }}
                                placeholder="Ex.: frete, entrega, caminhão"
                                className="bg-white text-xs"
                              />
                            </div>
                            <div className="mt-3 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <label className="text-xs font-semibold text-slate-700">
                                  Resposta que a Lia deve enviar
                                </label>
                                <span className="text-[10px] text-slate-400">
                                  {qa.response.length}/1000
                                </span>
                              </div>
                              <Textarea
                                rows={3}
                                maxLength={1000}
                                value={qa.response}
                                onChange={(e) => {
                                  const next = lia.customQA.map((item, i) =>
                                    i === idx ? { ...item, response: e.target.value } : item,
                                  );
                                  setLia({ ...lia, customQA: next });
                                }}
                                placeholder="Escreva uma resposta clara, cordial e objetiva..."
                                className="resize-y bg-white text-xs"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="mt-3 text-[11px] text-slate-500">
                      Até 50 regras. Cada palavra-chave pode ter até 100 caracteres e cada resposta
                      até 1.000 caracteres.
                    </p>
                  </section>

                  <div className="sticky bottom-3 z-10 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
                    <Button
                      type="submit"
                      disabled={savingAction}
                      className="w-full gap-2 rounded-xl bg-primary py-5 font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      {savingAction ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      {savingAction ? "Salvando configurações..." : "Salvar configurações da IA"}
                    </Button>
                    <p className="mt-2 text-center text-[10px] text-slate-500">
                      As alterações só entram em vigor no site depois de salvar.
                    </p>
                  </div>
                </form>

                <aside className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white xl:sticky xl:top-24 xl:col-span-5 h-[620px]">
                  <div className="border-b border-slate-200 bg-slate-900 px-5 py-4 text-white shrink-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
                          <Bot className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold flex items-center gap-1.5">
                            {lia.name || "Lia"}
                            <span className="h-2 w-2 rounded-full bg-emerald-400 inline-block" />
                          </p>
                          <p className="truncate text-[11px] text-slate-300">
                            {lia.subtitle || "Assistente virtual com IA"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                          Chat ao vivo
                        </span>
                        <button
                          type="button"
                          onClick={resetLiaPreviewChat}
                          disabled={liaPreviewLoading}
                          title="Reiniciar conversa"
                          aria-label="Reiniciar conversa"
                          className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-3 bg-slate-50 p-4">
                    {(liaPreviewMessages.length > 0
                      ? liaPreviewMessages
                      : [{ sender: "ai" as const, text: lia.greeting || DEFAULT_LIA.greeting }]
                    ).map((msg, i) => (
                      <div
                        key={i}
                        className={`flex items-start gap-2.5 max-w-[90%] ${
                          msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                            msg.sender === "user"
                              ? "bg-slate-900 text-white"
                              : msg.isError
                                ? "bg-amber-100 text-amber-700"
                                : "bg-orange-500 text-white"
                          }`}
                        >
                          {msg.sender === "user" ? (
                            <User className="h-3.5 w-3.5" />
                          ) : msg.isError ? (
                            <AlertCircle className="h-3.5 w-3.5" />
                          ) : (
                            <Bot className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <div
                          className={`min-w-0 rounded-2xl p-3 text-xs leading-relaxed shadow-sm ${
                            msg.sender === "user"
                              ? "rounded-tr-sm bg-slate-900 text-white"
                              : msg.isError
                                ? "rounded-tl-sm border border-amber-200 bg-amber-50 text-amber-900"
                                : "rounded-tl-sm border border-slate-200 bg-white text-slate-800"
                          }`}
                        >
                          {msg.sender === "ai" && !msg.isError ? (
                            <LiaMessageContent text={msg.text} />
                          ) : (
                            <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                          )}
                        </div>
                      </div>
                    ))}

                    {liaPreviewLoading && (
                      <div className="flex items-start gap-2.5 max-w-[85%] mr-auto">
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
                          <Bot className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-600 shadow-sm">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-500" />
                          <span>{lia.name || "Lia"} está respondendo...</span>
                        </div>
                      </div>
                    )}
                    <div ref={liaPreviewEndRef} />
                  </div>

                  {lia.quickPrompts.length > 0 && (
                    <div className="border-t border-slate-200 bg-white px-3 py-2 flex gap-1.5 overflow-x-auto shrink-0">
                      {lia.quickPrompts.map((qp, i) => (
                        <button
                          key={i}
                          type="button"
                          disabled={liaPreviewLoading}
                          onClick={() => void sendLiaPreviewMessage(qp)}
                          className="rounded-full border border-orange-200 bg-orange-50/70 px-2.5 py-1 text-[11px] font-medium text-orange-700 whitespace-nowrap transition-colors hover:border-orange-400 hover:bg-orange-100 cursor-pointer disabled:opacity-50"
                        >
                          {qp}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="border-t border-slate-200 bg-white p-3 shrink-0">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Converse com a Lia (ex.: tem cimento? qual o link?)"
                        value={liaPreviewInput}
                        disabled={liaPreviewLoading}
                        onChange={(e) => setLiaPreviewInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void sendLiaPreviewMessage(liaPreviewInput);
                          }
                        }}
                        className="min-w-0 bg-slate-50 text-xs rounded-full"
                      />
                      <Button
                        type="button"
                        size="icon"
                        aria-label="Enviar mensagem"
                        disabled={liaPreviewLoading || !liaPreviewInput.trim()}
                        onClick={() => void sendLiaPreviewMessage(liaPreviewInput)}
                        className="shrink-0 rounded-full bg-orange-500 hover:bg-orange-600 text-white"
                      >
                        {liaPreviewLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                      Este chat usa a IA real com os dados já salvos. Depois de editar a base de
                      conhecimento ou regras ao lado, clique em <strong>Salvar</strong> para testar
                      as mudanças aqui.
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          )}

          {/* SECTION 6: BIO PAGE */}
          {activeSection === "bio" && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Editor */}
              <form
                onSubmit={handleSaveBio}
                className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 font-[family-name:var(--font-display)]">
                      Editor da Página /bio
                    </h2>
                    <p className="text-xs text-slate-500">
                      Organize a ordem, visuais, ícones e destaques dos links oficiais.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="submit"
                      disabled={savingAction}
                      size="sm"
                      className={`text-xs gap-1.5 whitespace-nowrap font-semibold ${
                        bioDirty
                          ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {savingAction ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      {bioDirty ? "Salvar Alterações" : "Salvar"}
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="border-slate-200 text-xs gap-1.5 whitespace-nowrap"
                    >
                      <Link to="/bio" target="_blank">
                        <ExternalLink className="h-3.5 w-3.5" /> Abrir /bio
                      </Link>
                    </Button>
                  </div>
                </div>

                {bioDirty && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 flex items-center justify-between gap-3 text-xs text-amber-800">
                    <span>
                      Você tem alterações não salvas na pré-visualização. Clique em{" "}
                      <strong>Salvar</strong> para publicar em /bio.
                    </span>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700">Título da Página</label>
                    <Input
                      value={bio.title}
                      onChange={(e) => updateBioState({ ...bio, title: e.target.value })}
                      required
                      className="bg-slate-50 border-slate-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-700">
                      URL da Foto de Perfil
                    </label>
                    <Input
                      value={bio.avatar}
                      onChange={(e) => updateBioState({ ...bio, avatar: e.target.value })}
                      required
                      className="bg-slate-50 border-slate-200"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700">Subtítulo / Bio</label>
                  <Textarea
                    rows={2}
                    value={bio.subtitle}
                    onChange={(e) => updateBioState({ ...bio, subtitle: e.target.value })}
                    required
                    className="bg-slate-50 border-slate-200 resize-none"
                  />
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-800">
                        Cartão Central de Atendimento (Rodapé do /bio)
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Edite o telefone, horário e título exibidos no card de atendimento abaixo
                        dos links.
                      </p>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 shrink-0">
                      <input
                        type="checkbox"
                        checked={bio.contactCard?.enabled !== false}
                        onChange={(e) =>
                          updateBioState({
                            ...bio,
                            contactCard: {
                              ...(bio.contactCard ?? {}),
                              enabled: e.target.checked,
                            },
                          })
                        }
                        className="rounded border-slate-300 text-primary"
                      />
                      Exibir card
                    </label>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-500">Título do Card</label>
                      <Input
                        value={bio.contactCard?.title ?? "Central de Atendimento"}
                        onChange={(e) =>
                          updateBioState({
                            ...bio,
                            contactCard: {
                              ...(bio.contactCard ?? {}),
                              title: e.target.value,
                            },
                          })
                        }
                        className="bg-slate-50 border-slate-200 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-slate-500">Telefone / Região</label>
                      <Input
                        value={bio.contactCard?.phoneLine ?? "(11) 99999-9999 • São Paulo / SP"}
                        onChange={(e) =>
                          updateBioState({
                            ...bio,
                            contactCard: {
                              ...(bio.contactCard ?? {}),
                              phoneLine: e.target.value,
                            },
                          })
                        }
                        className="bg-slate-50 border-slate-200 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-500">Horário de Atendimento</label>
                    <Input
                      value={bio.contactCard?.hoursLine ?? "Segunda a Sábado: 08h às 18h"}
                      onChange={(e) =>
                        updateBioState({
                          ...bio,
                          contactCard: {
                            ...(bio.contactCard ?? {}),
                            hoursLine: e.target.value,
                          },
                        })
                      }
                      className="bg-slate-50 border-slate-200 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-800">
                        Visual Padrão dos Botões
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Aplica aos botões no modo padrão. Para mudar todos de uma vez, clique em
                        &ldquo;Aplicar em todos&rdquo;.
                      </p>
                    </div>
                    {bio.links.some((l) => l.style !== undefined) && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateBioState({
                            ...bio,
                            links: bio.links.map((item) => {
                              const { style: _removedStyle, ...rest } = item;
                              return rest;
                            }),
                          })
                        }
                        className="border-primary/40 bg-primary/5 text-primary hover:bg-primary/10 text-[11px] h-7 px-2.5 font-semibold"
                      >
                        Aplicar padrão em todos (
                        {bio.links.filter((l) => l.style !== undefined).length} personalizados)
                      </Button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {BIO_BUTTON_STYLE_OPTIONS.map((opt) => {
                      const currentStyle = bio.buttonStyle ?? "card";
                      const isSelected = currentStyle === opt.id;
                      const swatchClasses = getBioButtonVisualClasses(opt.id, false);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateBioState({ ...bio, buttonStyle: opt.id })}
                          className={`text-left p-3 rounded-xl border transition-all space-y-2.5 ${
                            isSelected
                              ? "border-primary bg-primary/5 ring-1 ring-primary"
                              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          {opt.id === "feature" ? (
                            <div
                              className={`w-full p-2 pointer-events-none space-y-1.5 ${swatchClasses.container}`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`h-4 w-4 inline-flex items-center justify-center ${swatchClasses.iconBox}`}
                                >
                                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                </span>
                                <span className="h-1.5 w-6 rounded-sm bg-slate-200" />
                              </div>
                              <div className="h-1.5 w-16 rounded-full bg-slate-700/60" />
                              <div className="h-1 w-full rounded-full bg-slate-300" />
                            </div>
                          ) : (
                            <div
                              className={`w-full h-8 px-2.5 flex items-center justify-between pointer-events-none ${swatchClasses.container}`}
                            >
                              <span className="flex items-center gap-1.5">
                                <span
                                  className={`h-4 w-4 inline-flex items-center justify-center ${swatchClasses.iconBox}`}
                                >
                                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                </span>
                                <span className="h-1.5 w-12 rounded-full bg-current opacity-30" />
                              </span>
                              <ExternalLink className={`h-2.5 w-2.5 ${swatchClasses.arrow}`} />
                            </div>
                          )}
                          <div>
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-xs font-semibold text-slate-900">
                                {opt.label}
                              </span>
                              {isSelected && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                              {opt.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-slate-800">
                      Blocos e Links ({bio.links.length})
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateBioState({
                            ...bio,
                            links: [
                              ...bio.links,
                              {
                                id: `div_${Date.now()}`,
                                type: "divider",
                                label: "",
                                url: "#divider",
                                icon: "Minus",
                                highlight: false,
                                dividerStyle: "solid",
                                dividerSpacing: "md",
                              },
                            ],
                          })
                        }
                        className="border-slate-200 text-xs gap-1 h-8"
                      >
                        <Minus className="h-3.5 w-3.5" /> Adicionar Linha
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateBioState({
                            ...bio,
                            links: [
                              ...bio.links,
                              {
                                id: `lnk_${Date.now()}`,
                                label: "Novo Link",
                                url: "https://",
                                icon: "ExternalLink",
                                highlight: false,
                              },
                            ],
                          })
                        }
                        className="border-slate-200 text-xs gap-1 h-8"
                      >
                        <Plus className="h-3.5 w-3.5" /> Adicionar Link
                      </Button>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {bio.links.map((lnk, idx) => {
                      if (lnk.type === "divider") {
                        const divStyle = lnk.dividerStyle ?? "solid";
                        const divSpacing = lnk.dividerSpacing ?? "md";
                        return (
                          <div
                            key={lnk.id}
                            className="py-3.5 first:pt-1 space-y-3 bg-slate-50/60 -mx-2 px-3 rounded-lg"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                                <Minus className="h-3.5 w-3.5 text-primary" />
                                Bloco #{idx + 1} · Linha / Espaçamento
                              </span>
                              <div className="flex items-center gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  disabled={idx === 0}
                                  onClick={() => moveBioLink(idx, -1)}
                                  className="h-7 w-7 text-slate-500"
                                  title="Mover para cima"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  disabled={idx === bio.links.length - 1}
                                  onClick={() => moveBioLink(idx, 1)}
                                  className="h-7 w-7 text-slate-500"
                                  title="Mover para baixo"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    updateBioState({
                                      ...bio,
                                      links: bio.links.filter((_, i) => i !== idx),
                                    })
                                  }
                                  className="h-7 w-7 text-red-600 hover:bg-red-50"
                                  title="Remover"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-[11px] text-slate-500 block">
                                  Estilo da Linha
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                  {(
                                    [
                                      { id: "solid", label: "Linha Sólida" },
                                      { id: "dashed", label: "Tracejada" },
                                      { id: "space", label: "Só Espaço" },
                                    ] as const
                                  ).map((opt) => (
                                    <button
                                      key={opt.id}
                                      type="button"
                                      onClick={() => {
                                        const updated = bio.links.map((item, i) =>
                                          i === idx ? { ...item, dividerStyle: opt.id } : item,
                                        );
                                        updateBioState({ ...bio, links: updated });
                                      }}
                                      className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
                                        divStyle === opt.id
                                          ? "border-primary bg-primary/10 text-primary font-semibold"
                                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-[11px] text-slate-500 block">
                                  Espaçamento Vertical
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                  {(
                                    [
                                      { id: "sm", label: "Pequeno" },
                                      { id: "md", label: "Médio" },
                                      { id: "lg", label: "Grande" },
                                    ] as const
                                  ).map((opt) => (
                                    <button
                                      key={opt.id}
                                      type="button"
                                      onClick={() => {
                                        const updated = bio.links.map((item, i) =>
                                          i === idx ? { ...item, dividerSpacing: opt.id } : item,
                                        );
                                        updateBioState({ ...bio, links: updated });
                                      }}
                                      className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
                                        divSpacing === opt.id
                                          ? "border-primary bg-primary/10 text-primary font-semibold"
                                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] text-slate-500">
                                Texto na linha (opcional)
                              </label>
                              <Input
                                value={lnk.label}
                                maxLength={120}
                                placeholder="Deixe vazio para só a linha, ou digite ex: Redes Sociais"
                                onChange={(e) => {
                                  const updated = bio.links.map((item, i) =>
                                    i === idx ? { ...item, label: e.target.value } : item,
                                  );
                                  updateBioState({ ...bio, links: updated });
                                }}
                                className="bg-white border-slate-200 text-xs"
                              />
                            </div>
                          </div>
                        );
                      }

                      const effectiveLinkStyle = resolveBioButtonStyle(lnk.style, bio.buttonStyle);
                      return (
                        <div key={lnk.id} className="py-4 first:pt-1 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-slate-500">
                              Botão #{idx + 1}
                              {lnk.style
                                ? ` · Visual: ${BIO_BUTTON_STYLE_OPTIONS.find((o) => o.id === lnk.style)?.label ?? lnk.style}`
                                : " · Usando padrão da página"}
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={idx === 0}
                                onClick={() => moveBioLink(idx, -1)}
                                className="h-7 w-7 text-slate-500"
                                title="Mover para cima"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={idx === bio.links.length - 1}
                                onClick={() => moveBioLink(idx, 1)}
                                className="h-7 w-7 text-slate-500"
                                title="Mover para baixo"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  updateBioState({
                                    ...bio,
                                    links: bio.links.filter((_, i) => i !== idx),
                                  })
                                }
                                className="h-7 w-7 text-red-600 hover:bg-red-50"
                                title="Remover"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[11px] text-slate-500">Texto do Botão</label>
                              <Input
                                value={lnk.label}
                                onChange={(e) => {
                                  const updated = bio.links.map((item, i) =>
                                    i === idx ? { ...item, label: e.target.value } : item,
                                  );
                                  updateBioState({ ...bio, links: updated });
                                }}
                                className="bg-slate-50 border-slate-200 text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] text-slate-500">
                                URL ou Rota (/produtos, #ia, https://...)
                              </label>
                              <Input
                                value={lnk.url}
                                onChange={(e) => {
                                  const updated = bio.links.map((item, i) =>
                                    i === idx ? { ...item, url: e.target.value } : item,
                                  );
                                  updateBioState({ ...bio, links: updated });
                                }}
                                className="bg-slate-50 border-slate-200 text-xs"
                              />
                            </div>
                          </div>

                          {/* Independent per-button style selector */}
                          <div className="space-y-1.5">
                            <label className="text-[11px] text-slate-500 block">
                              Visual deste botão (independente)
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = bio.links.map((item, i) => {
                                    if (i !== idx) return item;
                                    const { style: _removed, ...rest } = item;
                                    return rest;
                                  });
                                  updateBioState({ ...bio, links: updated });
                                }}
                                className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
                                  lnk.style === undefined
                                    ? "border-primary bg-primary/10 text-primary font-semibold"
                                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                Padrão da página
                              </button>
                              {BIO_BUTTON_STYLE_OPTIONS.map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => {
                                    const updated = bio.links.map((item, i) =>
                                      i === idx ? { ...item, style: opt.id } : item,
                                    );
                                    updateBioState({ ...bio, links: updated });
                                  }}
                                  className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
                                    lnk.style === opt.id
                                      ? "border-primary bg-primary/10 text-primary font-semibold"
                                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {effectiveLinkStyle === "feature" && (
                            <div className="space-y-1">
                              <label className="text-[11px] text-slate-500">
                                Descrição do Card (opcional)
                              </label>
                              <Input
                                value={lnk.description ?? ""}
                                maxLength={200}
                                placeholder="Ex: Fale com nossa equipe e receba seu orçamento rápido..."
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const updated = bio.links.map((item, i) => {
                                    if (i !== idx) return item;
                                    if (!val) {
                                      const { description: _removed, ...rest } = item;
                                      return rest;
                                    }
                                    return { ...item, description: val };
                                  });
                                  updateBioState({ ...bio, links: updated });
                                }}
                                className="bg-slate-50 border-slate-200 text-xs"
                              />
                            </div>
                          )}

                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <select
                                value={lnk.icon}
                                onChange={(e) => {
                                  const updated = bio.links.map((item, i) =>
                                    i === idx ? { ...item, icon: e.target.value } : item,
                                  );
                                  updateBioState({ ...bio, links: updated });
                                }}
                                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-none"
                              >
                                <option value="Sparkles">Sparkles (IA)</option>
                                <option value="Palette">Palette (Cores)</option>
                                <option value="MessageCircle">WhatsApp</option>
                                <option value="Package">Produtos</option>
                                <option value="Calculator">Orçamento</option>
                                <option value="Instagram">Instagram</option>
                                <option value="MapPin">Localização</option>
                                <option value="ExternalLink">Link Externo</option>
                              </select>

                              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
                                {bioIconBusyId === lnk.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Upload className="h-3.5 w-3.5 text-slate-500" />
                                )}
                                <span>
                                  {bioIconBusyId === lnk.id
                                    ? "Enviando..."
                                    : lnk.iconImage
                                      ? "Trocar ícone"
                                      : "Carregar ícone"}
                                </span>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp,image/gif"
                                  className="sr-only"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = "";
                                    if (!file) return;
                                    setBioIconBusyId(lnk.id);
                                    setBioIconErrorById((prev) => {
                                      const next = { ...prev };
                                      delete next[lnk.id];
                                      return next;
                                    });
                                    try {
                                      const compressedIcon = await compressIconFileToDataUrl(file);
                                      const updated = bio.links.map((item, i) =>
                                        i === idx ? { ...item, iconImage: compressedIcon } : item,
                                      );
                                      updateBioState({ ...bio, links: updated });
                                    } catch (err) {
                                      const msg =
                                        err instanceof Error
                                          ? err.message
                                          : "Erro ao carregar ícone.";
                                      setBioIconErrorById((prev) => ({
                                        ...prev,
                                        [lnk.id]: msg,
                                      }));
                                    } finally {
                                      setBioIconBusyId(null);
                                    }
                                  }}
                                />
                              </label>

                              {lnk.iconImage && (
                                <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-slate-200 bg-slate-50">
                                  <img
                                    src={lnk.iconImage}
                                    alt="Ícone"
                                    referrerPolicy="no-referrer"
                                    className="h-4 w-4 object-contain rounded-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = bio.links.map((item, i) => {
                                        if (i !== idx) return item;
                                        const { iconImage: _ic, ...rest } = item;
                                        return rest;
                                      });
                                      updateBioState({ ...bio, links: updated });
                                    }}
                                    className="text-[11px] text-red-600 hover:underline font-medium"
                                  >
                                    Remover
                                  </button>
                                </div>
                              )}

                              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 font-medium">
                                <input
                                  type="checkbox"
                                  checked={!!lnk.highlight}
                                  onChange={(e) => {
                                    const updated = bio.links.map((item, i) =>
                                      i === idx ? { ...item, highlight: e.target.checked } : item,
                                    );
                                    updateBioState({ ...bio, links: updated });
                                  }}
                                  className="rounded border-slate-300 text-primary"
                                />
                                Destacar botão
                              </label>
                            </div>
                            {bioIconErrorById[lnk.id] && (
                              <p className="text-[11px] text-amber-600">
                                {bioIconErrorById[lnk.id]}
                              </p>
                            )}
                          </div>

                          {effectiveLinkStyle === "feature" && (
                            <div className="rounded-lg border border-slate-200 bg-slate-50/70 overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedBioMediaId(
                                    expandedBioMediaId === lnk.id ? null : lnk.id,
                                  )
                                }
                                className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-slate-100/80 transition-colors"
                              >
                                <span className="flex items-center gap-2 text-[11px] font-semibold text-slate-700">
                                  {lnk.cardMapUrl ? (
                                    <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                                  ) : lnk.cardImage ? (
                                    <ImagePlus className="h-3.5 w-3.5 text-primary shrink-0" />
                                  ) : (
                                    <ImagePlus className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                  )}
                                  <span>Mídia do Card</span>
                                  <span className="font-normal text-slate-500">
                                    {lnk.cardMapUrl
                                      ? "· Google Maps ativo"
                                      : lnk.cardImage
                                        ? "· Imagem carregada"
                                        : "· Mapa ou Imagem (opcional)"}
                                  </span>
                                </span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 text-slate-500 transition-transform ${
                                    expandedBioMediaId === lnk.id ? "rotate-180" : ""
                                  }`}
                                />
                              </button>

                              {expandedBioMediaId === lnk.id &&
                                (() => {
                                  const activeTab =
                                    bioMediaModeById[lnk.id] ?? (lnk.cardImage ? "image" : "map");
                                  const mapDraft = bioMapDraftById[lnk.id] ?? lnk.cardMapUrl ?? "";
                                  const imageUrlDraft =
                                    bioImageDraftById[lnk.id] ??
                                    (lnk.cardImage?.startsWith("data:")
                                      ? ""
                                      : (lnk.cardImage ?? ""));
                                  const mediaErr = bioMediaErrorById[lnk.id];

                                  const clearMediaOnLink = () => {
                                    const updated = bio.links.map((item, i) => {
                                      if (i !== idx) return item;
                                      const { cardMapUrl: _m, cardImage: _img, ...rest } = item;
                                      return rest;
                                    });
                                    updateBioState({ ...bio, links: updated });
                                    setBioMapDraftById((prev) => ({
                                      ...prev,
                                      [lnk.id]: "",
                                    }));
                                    setBioImageDraftById((prev) => ({
                                      ...prev,
                                      [lnk.id]: "",
                                    }));
                                    setBioMediaErrorById((prev) => {
                                      const next = { ...prev };
                                      delete next[lnk.id];
                                      return next;
                                    });
                                  };

                                  const switchMediaTab = (tab: "map" | "image") => {
                                    setBioMediaModeById((prev) => ({
                                      ...prev,
                                      [lnk.id]: tab,
                                    }));
                                    setBioMediaErrorById((prev) => {
                                      const next = { ...prev };
                                      delete next[lnk.id];
                                      return next;
                                    });
                                    // Enforce mutually exclusive media: clear the opposite field
                                    const updated = bio.links.map((item, i) => {
                                      if (i !== idx) return item;
                                      if (tab === "map") {
                                        const { cardImage: _img, ...rest } = item;
                                        return rest;
                                      }
                                      const { cardMapUrl: _m, ...rest } = item;
                                      return rest;
                                    });
                                    updateBioState({ ...bio, links: updated });
                                    if (tab === "image") {
                                      setBioMapDraftById((prev) => ({
                                        ...prev,
                                        [lnk.id]: "",
                                      }));
                                    } else {
                                      setBioImageDraftById((prev) => ({
                                        ...prev,
                                        [lnk.id]: "",
                                      }));
                                    }
                                  };

                                  return (
                                    <div className="p-3 border-t border-slate-200 bg-white space-y-3">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => switchMediaTab("map")}
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
                                              activeTab === "map"
                                                ? "border-primary bg-primary/10 text-primary font-semibold"
                                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                            }`}
                                          >
                                            <MapPin className="h-3 w-3" />
                                            Mapa Google Maps
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => switchMediaTab("image")}
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
                                              activeTab === "image"
                                                ? "border-primary bg-primary/10 text-primary font-semibold"
                                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                            }`}
                                          >
                                            <ImagePlus className="h-3 w-3" />
                                            Carregar Imagem
                                          </button>
                                        </div>

                                        {(lnk.cardMapUrl || lnk.cardImage) && (
                                          <button
                                            type="button"
                                            onClick={clearMediaOnLink}
                                            className="text-[11px] text-red-600 hover:underline font-medium"
                                          >
                                            Remover mídia
                                          </button>
                                        )}
                                      </div>

                                      {activeTab === "map" ? (
                                        <div className="space-y-1.5">
                                          <label className="text-[11px] text-slate-500 block">
                                            Cole o código &lt;iframe&gt; para incorporar do Google
                                            Maps
                                          </label>
                                          <Textarea
                                            rows={2}
                                            value={mapDraft}
                                            placeholder='<iframe src="https://www.google.com/maps/embed?pb=..." ...></iframe>'
                                            onChange={(e) => {
                                              const raw = e.target.value;
                                              setBioMapDraftById((prev) => ({
                                                ...prev,
                                                [lnk.id]: raw,
                                              }));
                                              if (!raw.trim()) {
                                                const updated = bio.links.map((item, i) => {
                                                  if (i !== idx) return item;
                                                  const {
                                                    cardMapUrl: _m,
                                                    cardImage: _img,
                                                    ...rest
                                                  } = item;
                                                  return rest;
                                                });
                                                updateBioState({ ...bio, links: updated });
                                                setBioMediaErrorById((prev) => {
                                                  const next = { ...prev };
                                                  delete next[lnk.id];
                                                  return next;
                                                });
                                                return;
                                              }
                                              const safeUrl = extractSafeGoogleMapsEmbedUrl(raw);
                                              if (safeUrl) {
                                                const updated = bio.links.map((item, i) => {
                                                  if (i !== idx) return item;
                                                  const { cardImage: _img, ...rest } = item;
                                                  return { ...rest, cardMapUrl: safeUrl };
                                                });
                                                updateBioState({ ...bio, links: updated });
                                                setBioMediaErrorById((prev) => {
                                                  const next = { ...prev };
                                                  delete next[lnk.id];
                                                  return next;
                                                });
                                              } else {
                                                setBioMediaErrorById((prev) => ({
                                                  ...prev,
                                                  [lnk.id]:
                                                    "Cole o código <iframe> ou link de incorporação oficial do Google Maps (Compartilhar → Incorporar um mapa).",
                                                }));
                                              }
                                            }}
                                            className="bg-slate-50 border-slate-200 text-xs font-mono resize-none"
                                          />
                                          {lnk.cardMapUrl && !mediaErr && (
                                            <p className="text-[11px] text-emerald-600 flex items-center gap-1 font-medium">
                                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                                              Mapa do Google Maps reconhecido e pronto para exibir.
                                            </p>
                                          )}
                                          {mediaErr && (
                                            <p className="text-[11px] text-amber-600">{mediaErr}</p>
                                          )}
                                        </div>
                                      ) : (
                                        <div className="space-y-2">
                                          <div className="flex flex-wrap items-center gap-2">
                                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer transition-colors">
                                              {bioMediaBusyId === lnk.id ? (
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                              ) : (
                                                <Upload className="h-3.5 w-3.5" />
                                              )}
                                              <span>
                                                {bioMediaBusyId === lnk.id
                                                  ? "Processando..."
                                                  : "Carregar imagem do aparelho"}
                                              </span>
                                              <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp,image/gif"
                                                className="sr-only"
                                                onChange={async (e) => {
                                                  const file = e.target.files?.[0];
                                                  e.target.value = "";
                                                  if (!file) return;
                                                  setBioMediaBusyId(lnk.id);
                                                  setBioMediaErrorById((prev) => {
                                                    const next = { ...prev };
                                                    delete next[lnk.id];
                                                    return next;
                                                  });
                                                  try {
                                                    const compressed =
                                                      await compressImageFileToDataUrl(file);
                                                    const updated = bio.links.map((item, i) => {
                                                      if (i !== idx) return item;
                                                      const { cardMapUrl: _m, ...rest } = item;
                                                      return { ...rest, cardImage: compressed };
                                                    });
                                                    updateBioState({ ...bio, links: updated });
                                                    setBioImageDraftById((prev) => ({
                                                      ...prev,
                                                      [lnk.id]: "",
                                                    }));
                                                  } catch (err) {
                                                    const msg =
                                                      err instanceof Error
                                                        ? err.message
                                                        : "Não foi possível carregar a imagem.";
                                                    setBioMediaErrorById((prev) => ({
                                                      ...prev,
                                                      [lnk.id]: msg,
                                                    }));
                                                  } finally {
                                                    setBioMediaBusyId(null);
                                                  }
                                                }}
                                              />
                                            </label>
                                          </div>

                                          <div className="space-y-1">
                                            <label className="text-[11px] text-slate-500 block">
                                              Ou informe uma URL https:// da imagem
                                            </label>
                                            <Input
                                              value={imageUrlDraft}
                                              placeholder="https://..."
                                              onChange={(e) => {
                                                const raw = e.target.value;
                                                setBioImageDraftById((prev) => ({
                                                  ...prev,
                                                  [lnk.id]: raw,
                                                }));
                                                const val = raw.trim();
                                                if (!val) {
                                                  const updated = bio.links.map((item, i) => {
                                                    if (i !== idx) return item;
                                                    const {
                                                      cardImage: _img,
                                                      cardMapUrl: _m,
                                                      ...rest
                                                    } = item;
                                                    return rest;
                                                  });
                                                  updateBioState({ ...bio, links: updated });
                                                  setBioMediaErrorById((prev) => {
                                                    const next = { ...prev };
                                                    delete next[lnk.id];
                                                    return next;
                                                  });
                                                  return;
                                                }
                                                const safeImg = sanitizeCardImageSrc(val);
                                                if (safeImg) {
                                                  const updated = bio.links.map((item, i) => {
                                                    if (i !== idx) return item;
                                                    const { cardMapUrl: _m, ...rest } = item;
                                                    return { ...rest, cardImage: safeImg };
                                                  });
                                                  updateBioState({ ...bio, links: updated });
                                                  setBioMediaErrorById((prev) => {
                                                    const next = { ...prev };
                                                    delete next[lnk.id];
                                                    return next;
                                                  });
                                                } else {
                                                  setBioMediaErrorById((prev) => ({
                                                    ...prev,
                                                    [lnk.id]:
                                                      "Informe um link https:// válido para a imagem.",
                                                  }));
                                                }
                                              }}
                                              className="bg-slate-50 border-slate-200 text-xs"
                                            />
                                          </div>

                                          {mediaErr && (
                                            <p className="text-[11px] text-amber-600">{mediaErr}</p>
                                          )}

                                          {lnk.cardImage && (
                                            <div className="flex items-center gap-3 pt-1">
                                              <img
                                                src={lnk.cardImage}
                                                alt={lnk.label}
                                                referrerPolicy="no-referrer"
                                                className="h-14 w-24 rounded-md object-cover border border-slate-200 bg-slate-100"
                                              />
                                              <span className="text-[11px] text-emerald-600 font-medium">
                                                Imagem pronta no card.
                                              </span>
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={savingAction}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-5 rounded-xl gap-2"
                >
                  {savingAction ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Salvar Página /bio
                </Button>
              </form>

              {/* Live Mobile /bio Preview */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 lg:sticky lg:top-24 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-600">
                      Pré-visualização em Tempo Real
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Arraste qualquer bloco abaixo para mudar a ordem
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={savingAction}
                    onClick={() => void saveBioChanges()}
                    className={`h-7 px-2.5 text-[11px] gap-1 ${
                      bioDirty
                        ? "bg-primary hover:bg-primary/90 text-primary-foreground"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                    }`}
                  >
                    {savingAction ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Save className="h-3 w-3" />
                    )}
                    {bioDirty ? "Salvar alterações" : "Salvo"}
                  </Button>
                </div>
                <div className="border border-slate-200 rounded-2xl overflow-hidden bg-background">
                  <div className="bg-primary text-primary-foreground text-[10px] py-1.5 px-3 text-center font-medium">
                    NS Aparecida Home Center
                  </div>
                  <div className="p-5 flex flex-col items-center text-center space-y-4">
                    <img
                      src={bio.avatar || "/uploads/download.png"}
                      alt={bio.title}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded-full object-cover border-2 border-slate-200"
                    />
                    <div className="space-y-1">
                      <h3 className="font-bold text-sm text-slate-900">{bio.title}</h3>
                      <p className="text-[11px] text-slate-500 max-w-[240px]">{bio.subtitle}</p>
                    </div>
                    <div ref={previewListRef} className="w-full space-y-2.5 pt-1 relative">
                      {bio.links.map((lnk, idx) => {
                        const isDraggingActive = Boolean(previewDrag?.active);
                        const isDraggingThis = isDraggingActive && previewDrag?.fromIdx === idx;
                        const showDropLineBefore =
                          isDraggingActive &&
                          previewDrag !== null &&
                          previewDrag.insertSlot === idx &&
                          previewDrag.insertSlot !== previewDrag.fromIdx &&
                          previewDrag.insertSlot !== previewDrag.fromIdx + 1;

                        const dragStateClass = isDraggingThis
                          ? "opacity-35 scale-[0.98] ring-2 ring-dashed ring-primary/50"
                          : "";

                        const dropBar = showDropLineBefore ? (
                          <div className="relative h-0 z-20 pointer-events-none">
                            <div className="absolute -top-2.5 inset-x-0 flex items-center">
                              <span className="h-2.5 w-2.5 rounded-full bg-primary shrink-0 -mr-1 shadow-xs" />
                              <div className="flex-1 h-0.5 bg-primary rounded-full shadow-xs" />
                              <span className="ml-1.5 text-[10px] font-bold text-white bg-primary px-2 py-0.5 rounded-full shrink-0 shadow-xs">
                                Soltar aqui
                              </span>
                            </div>
                          </div>
                        ) : null;

                        if (lnk.type === "divider") {
                          const spacingClass =
                            lnk.dividerSpacing === "sm"
                              ? "py-1.5"
                              : lnk.dividerSpacing === "lg"
                                ? "py-4"
                                : "py-2.5";
                          const divStyle = lnk.dividerStyle ?? "solid";
                          const trimmedLabel = lnk.label.trim();
                          const lineBorderClass =
                            divStyle === "dashed"
                              ? "border-t border-dashed border-slate-300"
                              : "border-t border-slate-200";

                          return (
                            <div key={lnk.id} data-preview-slot-idx={idx}>
                              {dropBar}
                              <div
                                onPointerDown={(e) => handlePreviewPointerDown(e, idx, lnk)}
                                title="Arraste para mover esta linha"
                                className={`group/drag w-full flex items-center gap-2 rounded-lg px-1.5 cursor-grab active:cursor-grabbing select-none transition-all hover:bg-slate-100/80 ${spacingClass} ${dragStateClass}`}
                              >
                                <GripVertical className="h-3.5 w-3.5 text-slate-300 group-hover/drag:text-slate-500 shrink-0 touch-none" />
                                {divStyle === "space" ? (
                                  trimmedLabel ? (
                                    <span className="mx-auto text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                      {trimmedLabel}
                                    </span>
                                  ) : (
                                    <span className="flex-1 border-t border-dotted border-slate-200/80 group-hover/drag:border-slate-300" />
                                  )
                                ) : trimmedLabel ? (
                                  <>
                                    <div className={`flex-1 ${lineBorderClass}`} />
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                                      {trimmedLabel}
                                    </span>
                                    <div className={`flex-1 ${lineBorderClass}`} />
                                  </>
                                ) : (
                                  <div className={`flex-1 ${lineBorderClass}`} />
                                )}
                              </div>
                            </div>
                          );
                        }

                        const effectiveStyle = resolveBioButtonStyle(lnk.style, bio.buttonStyle);
                        const previewBtn = getBioButtonVisualClasses(effectiveStyle, lnk.highlight);
                        if (effectiveStyle === "feature") {
                          const previewMapUrl = extractSafeGoogleMapsEmbedUrl(lnk.cardMapUrl);
                          const previewImg = previewMapUrl
                            ? null
                            : sanitizeCardImageSrc(lnk.cardImage);
                          return (
                            <div key={lnk.id} data-preview-slot-idx={idx}>
                              {dropBar}
                              <div
                                onPointerDown={(e) => handlePreviewPointerDown(e, idx, lnk)}
                                title="Arraste para mover este card"
                                className={`group/drag w-full p-3.5 text-left transition-all space-y-2 cursor-grab active:cursor-grabbing select-none ${previewBtn.container} ${dragStateClass}`}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1.5">
                                    <GripVertical
                                      className={`h-3.5 w-3.5 shrink-0 touch-none transition-opacity ${
                                        lnk.highlight
                                          ? "text-white/60 group-hover/drag:text-white"
                                          : "text-slate-300 group-hover/drag:text-slate-500"
                                      }`}
                                    />
                                    <span
                                      className={`h-6 w-6 inline-flex items-center justify-center ${previewBtn.iconBox}`}
                                    >
                                      {renderPreviewLinkIcon(lnk)}
                                    </span>
                                  </div>
                                  <span
                                    className={`text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                                      lnk.highlight
                                        ? "bg-white/15 text-white"
                                        : "bg-slate-100 text-slate-500"
                                    }`}
                                  >
                                    {previewMapUrl ? "Mapa" : lnk.highlight ? "Destaque" : "Card"}
                                  </span>
                                </div>
                                <div className="space-y-0.5">
                                  <p className="text-xs font-bold leading-snug truncate">
                                    {lnk.label}
                                  </p>
                                  <p
                                    className={`text-[10px] leading-snug line-clamp-2 ${
                                      lnk.highlight ? "text-white/85" : "text-slate-500"
                                    }`}
                                  >
                                    {lnk.description?.trim() || "Clique para abrir este conteúdo."}
                                  </p>
                                </div>
                                {previewMapUrl && (
                                  <div className="w-full h-48 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 pointer-events-none">
                                    <iframe
                                      src={previewMapUrl}
                                      title={lnk.label}
                                      loading="lazy"
                                      referrerPolicy="no-referrer-when-downgrade"
                                      className="w-full h-full border-0 pointer-events-none"
                                    />
                                  </div>
                                )}
                                {previewImg && (
                                  <div className="w-full h-24 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 pointer-events-none">
                                    <img
                                      src={previewImg}
                                      alt={lnk.label}
                                      draggable={false}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                )}
                                <div
                                  className={`pt-1.5 border-t flex items-center justify-between text-[10px] font-semibold ${
                                    lnk.highlight
                                      ? "border-white/20 text-white"
                                      : "border-slate-200 text-primary"
                                  }`}
                                >
                                  <span>Clique para abrir</span>
                                  <ExternalLink className={`h-3 w-3 ${previewBtn.arrow}`} />
                                </div>
                              </div>
                            </div>
                          );
                        }
                        return (
                          <div key={lnk.id} data-preview-slot-idx={idx}>
                            {dropBar}
                            <div
                              onPointerDown={(e) => handlePreviewPointerDown(e, idx, lnk)}
                              title="Arraste para mover este botão"
                              className={`group/drag w-full px-3 py-2.5 text-xs font-semibold flex items-center justify-between transition-all cursor-grab active:cursor-grabbing select-none ${previewBtn.container} ${dragStateClass}`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <GripVertical
                                  className={`h-3.5 w-3.5 shrink-0 touch-none transition-opacity ${
                                    lnk.highlight
                                      ? "text-white/60 group-hover/drag:text-white"
                                      : "text-slate-300 group-hover/drag:text-slate-500"
                                  }`}
                                />
                                <span
                                  className={`h-6 w-6 shrink-0 inline-flex items-center justify-center ${previewBtn.iconBox}`}
                                >
                                  {renderPreviewLinkIcon(lnk)}
                                </span>
                                <span className="truncate">{lnk.label}</span>
                              </div>
                              <ExternalLink
                                className={`h-3.5 w-3.5 shrink-0 ${previewBtn.arrow}`}
                              />
                            </div>
                          </div>
                        );
                      })}

                      {previewDrag?.active &&
                        previewDrag.insertSlot === bio.links.length &&
                        previewDrag.insertSlot !== previewDrag.fromIdx + 1 && (
                          <div className="relative h-0 z-20 pointer-events-none">
                            <div className="absolute -top-1.5 inset-x-0 flex items-center">
                              <span className="h-2.5 w-2.5 rounded-full bg-primary shrink-0 -mr-1 shadow-xs" />
                              <div className="flex-1 h-0.5 bg-primary rounded-full shadow-xs" />
                              <span className="ml-1.5 text-[10px] font-bold text-white bg-primary px-2 py-0.5 rounded-full shrink-0 shadow-xs">
                                Soltar aqui
                              </span>
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
                {previewDrag?.active && (
                  <div
                    className="fixed z-50 pointer-events-none inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-lg border border-slate-700"
                    style={{
                      left: previewDrag.currentX + 12,
                      top: previewDrag.currentY - 18,
                    }}
                  >
                    <GripVertical className="h-3.5 w-3.5 text-slate-400" />
                    <span className="max-w-[180px] truncate">{previewDrag.label}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 6B: WHALINK */}
          {activeSection === "whalink" &&
            (() => {
              const whaDigits = whaNumber.replace(/\D/g, "");
              const whaFormattedPhone =
                whaDigits.length === 10 || whaDigits.length === 11
                  ? `55${whaDigits}`
                  : whaDigits.length >= 12 && whaDigits.length <= 15
                    ? whaDigits
                    : null;
              const whaGeneratedUrl = whaFormattedPhone
                ? `https://wa.me/${whaFormattedPhone}${
                    whaMessage.trim() ? `?text=${encodeURIComponent(whaMessage.trim())}` : ""
                  }`
                : "";

              const handleCopyWhaLink = async () => {
                if (!whaGeneratedUrl) return;
                try {
                  await navigator.clipboard.writeText(whaGeneratedUrl);
                  setWhaCopied(true);
                  showToast("Link do WhatsApp copiado!");
                  setTimeout(() => setWhaCopied(false), 2500);
                } catch {
                  showToast("Não foi possível copiar o link.", "error");
                }
              };

              return (
                <div className="grid lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                          <WhatsAppIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <h2 className="text-base font-bold text-slate-900 font-[family-name:var(--font-display)]">
                            WhaLink · Gerador de Link do WhatsApp
                          </h2>
                          <p className="text-xs text-slate-500">
                            Digite o número com DDD e a mensagem desejada para gerar o link pronto.
                          </p>
                        </div>
                      </div>
                      {(whaNumber || whaMessage) && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setWhaNumber("");
                            setWhaMessage("");
                            setWhaCopied(false);
                          }}
                          className="text-xs text-slate-500 hover:text-slate-800 h-8"
                        >
                          Limpar
                        </Button>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-700">
                          Número do WhatsApp (com DDD)
                        </label>
                        <Input
                          type="tel"
                          value={whaNumber}
                          onChange={(e) => {
                            setWhaNumber(e.target.value);
                            setWhaCopied(false);
                          }}
                          placeholder="Ex: (11) 99999-9999 ou 5511999999999"
                          className="bg-slate-50 border-slate-200"
                        />
                        <p className="text-[11px] text-slate-500">
                          Para números do Brasil (10 ou 11 dígitos), o código +55 é incluído
                          automaticamente.
                        </p>
                        {whaDigits.length > 0 && !whaFormattedPhone && (
                          <p className="text-[11px] text-amber-600 font-medium">
                            Informe um número válido com DDD (mínimo de 10 dígitos).
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-700">
                          Mensagem personalizada (opcional)
                        </label>
                        <Textarea
                          rows={4}
                          value={whaMessage}
                          onChange={(e) => {
                            setWhaMessage(e.target.value);
                            setWhaCopied(false);
                          }}
                          placeholder="Ex: Olá! Gostaria de fazer um orçamento de materiais."
                          className="bg-slate-50 border-slate-200 resize-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">Link Gerado</h3>
                      {whaGeneratedUrl && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          <CheckCircle2 className="h-3 w-3" /> Pronto
                        </span>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 min-h-[84px] flex items-center">
                      {whaGeneratedUrl ? (
                        <p className="text-xs font-mono text-slate-800 break-all select-all leading-relaxed">
                          {whaGeneratedUrl}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400">
                          Digite o número de WhatsApp ao lado para gerar seu link aqui.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <Button
                        type="button"
                        disabled={!whaGeneratedUrl}
                        onClick={() => void handleCopyWhaLink()}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-5 rounded-xl gap-2"
                      >
                        {whaCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {whaCopied ? "Link Copiado!" : "Copiar Link"}
                      </Button>

                      <div className="grid grid-cols-2 gap-2">
                        {whaGeneratedUrl ? (
                          <Button
                            asChild
                            variant="outline"
                            className="border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl gap-1.5 text-xs"
                          >
                            <a href={whaGeneratedUrl} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-3.5 w-3.5" /> Testar Link
                            </a>
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            disabled
                            variant="outline"
                            className="border-slate-200 text-slate-400 rounded-xl gap-1.5 text-xs"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Testar Link
                          </Button>
                        )}

                        <Button
                          type="button"
                          disabled={!whaGeneratedUrl}
                          variant="outline"
                          onClick={() => {
                            if (!whaGeneratedUrl) return;
                            updateBioState({
                              ...bio,
                              links: [
                                ...bio.links,
                                {
                                  id: `lnk_${Date.now()}`,
                                  label: "Falar no WhatsApp",
                                  url: whaGeneratedUrl,
                                  icon: "MessageCircle",
                                  highlight: false,
                                },
                              ],
                            });
                            setActiveSection("bio");
                            showToast(
                              "Botão adicionado à prévia da /bio! Clique em Salvar para publicar.",
                            );
                          }}
                          className="border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl gap-1.5 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" /> Usar na /bio
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

          {/* SECTION: TESTIMONIALS */}
          {activeSection === "testimonials" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-xl p-6">
                <div>
                  <h1 className="text-xl font-bold text-slate-900 tracking-tight font-[family-name:var(--font-display)]">
                    Avaliações & Depoimentos
                  </h1>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Gerencie os depoimentos exibidos na seção "O que nossos clientes dizem" do site.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    onClick={handleSeedDefaultTestimonials}
                    disabled={savingAction}
                    className="border-slate-200 text-slate-700 hover:bg-slate-50 gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Carregar Padrões
                  </Button>
                  <Button
                    onClick={handleOpenNewTestimonial}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    Nova Avaliação
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col space-y-4 shadow-xs relative group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, s) => (
                          <Star
                            key={s}
                            className={`h-4 w-4 ${s < t.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-slate-500 hover:text-slate-900"
                          onClick={() => handleOpenEditTestimonial(t)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label={`Excluir avaliação de ${t.name}`}
                          title="Excluir avaliação"
                          disabled={savingAction}
                          className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => setTestimonialDeleteId(t.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed flex-1">"{t.content}"</p>

                    <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                      <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {t.initial || (t.name ? t.name.charAt(0).toUpperCase() : "C")}
                      </div>
                      <div className="overflow-hidden">
                        <p className="font-bold text-sm text-slate-900 truncate flex items-center gap-1.5">
                          {t.name}
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                        </p>
                        <p className="text-xs text-slate-500 truncate">{t.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {testimonials.length === 0 && (
                  <div className="col-span-full py-16 text-center bg-white border border-slate-200 rounded-xl text-slate-500 space-y-3">
                    <Star className="h-10 w-10 mx-auto text-slate-300" />
                    <p className="font-medium">Nenhuma avaliação cadastrada.</p>
                    <Button onClick={handleOpenNewTestimonial} variant="outline" size="sm">
                      Cadastrar primeira avaliação
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION 7: NEWSLETTER */}
          {activeSection === "newsletter" && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    placeholder="Filtrar por e-mail..."
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    className="pl-9 bg-slate-50 border-slate-200 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    onClick={() => void handleCopySubscribers()}
                    disabled={filteredSubscribers.length === 0}
                    variant="outline"
                    size="sm"
                    className="border-slate-200 text-slate-700 gap-1.5 text-xs whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copiar E-mails
                  </Button>
                  <Button
                    onClick={() =>
                      downloadCsv(
                        "newsletter-ns-aparecida.csv",
                        ["E-mail", "Data de Cadastro"],
                        filteredSubscribers.map((s) => [s.email, formatDateTimePt(s.createdAtMs)]),
                      )
                    }
                    disabled={filteredSubscribers.length === 0}
                    variant="outline"
                    size="sm"
                    className="border-slate-200 text-slate-700 gap-1.5 text-xs whitespace-nowrap"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" /> Exportar CSV
                  </Button>
                </div>
              </div>

              {filteredSubscribers.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-2">
                  <Mail className="h-10 w-10 text-slate-300 mx-auto" />
                  <p className="font-semibold text-slate-900">Nenhum inscrito encontrado</p>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                        <th className="py-3 px-4">E-mail</th>
                        <th className="py-3 px-4">Data de Inscrição</th>
                        <th className="py-3 px-4 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredSubscribers.map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-4 font-medium text-slate-900">{sub.email}</td>
                          <td className="py-3 px-4 text-xs text-slate-500 font-mono tabular-nums">
                            {formatDateTimePt(sub.createdAtMs)}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              onClick={() => void handleDeleteSubscriber(sub.id)}
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2.5 text-xs text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* SECTION 8: ADMINS */}
          {activeSection === "admins" && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div>
                  <h2 className="text-base font-bold text-slate-900 font-[family-name:var(--font-display)]">
                    Criar Novo Administrador
                  </h2>
                  <p className="text-xs text-slate-500">
                    Cadastre uma nova conta informando apenas o e-mail e a senha. A conta será
                    criada no Firebase Authentication e autorizada automaticamente neste painel.
                  </p>
                </div>

                <form onSubmit={handleAddAdmin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      E-mail do administrador *
                    </label>
                    <div className="relative">
                      <Input
                        type="email"
                        placeholder="equipe@nsparecida.com.br"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        required
                        className="bg-slate-50 border-slate-200 pl-9"
                      />
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      Senha de acesso *
                    </label>
                    <div className="relative">
                      <Input
                        type={showNewAdminPassword ? "text" : "password"}
                        placeholder="Mínimo 6 caracteres"
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        required
                        minLength={6}
                        className="bg-slate-50 border-slate-200 pl-9 pr-10"
                      />
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                      <button
                        type="button"
                        onClick={() => setShowNewAdminPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                        tabIndex={-1}
                      >
                        {showNewAdminPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      O novo administrador usará este e-mail e senha para fazer login em /admin.
                    </p>
                  </div>
                  <Button
                    type="submit"
                    disabled={savingAction}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-5 rounded-xl gap-2 text-sm shadow-sm"
                  >
                    {savingAction ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    Criar Conta de Administrador
                  </Button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="text-base font-bold text-slate-900 font-[family-name:var(--font-display)]">
                    Administradores Autorizados
                  </h2>
                  <p className="text-xs text-slate-500">
                    Contas com permissão de leitura e escrita total no painel.
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  {/* Primary bootstrapped admin always shown */}
                  <div className="px-6 py-4 flex items-center justify-between gap-4 bg-slate-50/40">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Administrador Principal
                      </p>
                      <p className="text-xs text-slate-500">
                        {PRIMARY_ADMIN_EMAIL} &middot; Permissão permanente nas regras
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 shrink-0">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" /> Principal
                    </span>
                  </div>

                  {admins.map((adm) => (
                    <div
                      key={adm.uid}
                      className="px-6 py-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{adm.name}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {adm.email} &middot; <span className="font-mono">{adm.uid}</span> &middot;{" "}
                          <span className="font-mono tabular-nums">
                            {formatDateShortPt(adm.createdAtMs)}
                          </span>
                        </p>
                      </div>
                      {adm.uid !== user.uid && (
                        <Button
                          onClick={() => void handleDeleteAdmin(adm.uid)}
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:bg-red-50 px-2.5 shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Create / Edit Dialog */}
      <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
        <DialogContent className="sm:max-w-xl bg-white border-slate-200 text-slate-900">
          <DialogHeader>
            <DialogTitle className="font-bold text-lg font-[family-name:var(--font-display)]">
              {editingProdId ? "Editar Produto" : "Cadastrar Novo Produto"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveProduct} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Nome do Produto *</label>
              <Input
                placeholder="Ex: Cimento CP II-Z 50kg"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                required
                className="bg-slate-50 border-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Departamento</label>
                <select
                  required
                  value={prodCat}
                  onChange={(e) => setProdCat(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none"
                >
                  {productCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Etiqueta / Destaque</label>
                <Input
                  placeholder="Oferta / Mais Vendido"
                  value={prodBadge}
                  onChange={(e) => setProdBadge(e.target.value)}
                  className="bg-slate-50 border-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Preço Atual *</label>
                <Input
                  placeholder="R$ 34,90"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  required
                  className="bg-slate-50 border-slate-200 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Preço Antigo (opcional) {modalDiscountPct > 0 ? `· ${modalDiscountPct}% OFF` : ""}
                </label>
                <Input
                  placeholder="R$ 39,90"
                  value={prodOldPrice}
                  onChange={(e) => setProdOldPrice(e.target.value)}
                  className="bg-slate-50 border-slate-200 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">URL da Imagem</label>
              <div className="flex items-center gap-3">
                <ProductThumb src={prodImage} alt={prodName || "Preview"} />
                <Input
                  placeholder="/uploads/download.png"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  className="bg-slate-50 border-slate-200 flex-1"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Descrição</label>
              <Textarea
                rows={3}
                placeholder="Aplicação, rendimento, especificações técnicas..."
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                className="bg-slate-50 border-slate-200 resize-none"
              />
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setProductDialogOpen(false)}
                className="border-slate-200"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={savingAction}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2"
              >
                {savingAction ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {editingProdId ? "Salvar Alterações" : "Cadastrar Produto"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* Confirm delete testimonial */}
      <Dialog
        open={testimonialDeleteId !== null}
        onOpenChange={(open) => {
          if (!open && !savingAction) setTestimonialDeleteId(null);
        }}
      >
        <DialogContent className="sm:max-w-md bg-white border-slate-200 text-slate-900">
          <DialogHeader>
            <DialogTitle>Excluir avaliação?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Esta avaliação será removida permanentemente do site. Essa ação não pode ser desfeita.
          </p>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={savingAction}
              onClick={() => setTestimonialDeleteId(null)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={savingAction}
              onClick={handleDeleteTestimonial}
            >
              {savingAction && <Loader2 className="h-4 w-4 animate-spin" />}
              Excluir avaliação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Testimonial Dialog */}
      <Dialog open={testimonialDialogOpen} onOpenChange={setTestimonialDialogOpen}>
        <DialogContent className="sm:max-w-md bg-white border-slate-200 text-slate-900">
          <DialogHeader>
            <DialogTitle className="font-bold text-lg font-[family-name:var(--font-display)]">
              {editingTestimonial ? "Editar Avaliação" : "Cadastrar Nova Avaliação"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Nome do Cliente *</label>
              <Input
                placeholder="Ex: Carlos Andrade"
                value={testiName}
                onChange={(e) => setTestiName(e.target.value)}
                className="bg-slate-50 border-slate-200"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Cargo / Profissão</label>
              <Input
                placeholder="Ex: Mestre de Obras / Arquiteta"
                value={testiRole}
                onChange={(e) => setTestiRole(e.target.value)}
                className="bg-slate-50 border-slate-200"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Inicial (Avatar)</label>
                <Input
                  placeholder="Ex: C"
                  value={testiInitial}
                  onChange={(e) => setTestiInitial(e.target.value)}
                  maxLength={2}
                  className="bg-slate-50 border-slate-200"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Nota (1 a 5)</label>
                <select
                  value={testiRating}
                  onChange={(e) => setTestiRating(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none"
                >
                  <option value={5}>5 - Excelente (⭐⭐⭐⭐⭐)</option>
                  <option value={4}>4 - Muito Bom (⭐⭐⭐⭐)</option>
                  <option value={3}>3 - Bom (⭐⭐⭐)</option>
                  <option value={2}>2 - Regular (⭐⭐)</option>
                  <option value={1}>1 - Ruim (⭐)</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Depoimento *</label>
              <Textarea
                rows={4}
                placeholder="Escreva a avaliação do cliente..."
                value={testiContent}
                onChange={(e) => setTestiContent(e.target.value)}
                className="bg-slate-50 border-slate-200 resize-none"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTestimonialDialogOpen(false)}
              className="border-slate-200"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={savingAction}
              onClick={handleSaveTestimonial}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2"
            >
              {savingAction && <Loader2 className="h-4 w-4 animate-spin" />}
              Salvar Avaliação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Outlet />
    </div>
  );
}

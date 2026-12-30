import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Truck,
  Package,
  Handshake,
  CreditCard,
  Menu,
  X,
  Phone,
  ShieldCheck,
  Clock,
  Calculator,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { fetchFooterSettings, buildWhatsAppUrl } from "@/lib/db";

import logoImg from "/uploads/download.png";

export const Route = createFileRoute("/servicos")({
  head: () => ({
    meta: [
      { title: "Serviços e Entrega de Materiais | NS Aparecida – Tucumã" },
      { name: "description", content: "Consulte os serviços da NS Aparecida Home Center: orçamento de materiais, separação de pedidos e disponibilidade de entrega em Tucumã–PA e região." },
    ],
    links: [{ rel: "canonical", href: "https://ns-aparecida-live.vercel.app/servicos" }],
  }),
  component: ServicosPage,
});

const SERVICES = [
  {
    icon: Truck,
    title: "Entrega em Obra",
    desc: "Frota própria para levar seus materiais diretamente na sua obra ou residência, com janela de horário combinada e pontualidade garantida.",
    highlights: [
      "Entrega em toda a região",
      "Combinada com a sua equipe",
      "Para compras acima de R$ 300",
    ],
  },
  {
    icon: Package,
    title: "Separação de Pedidos",
    desc: "Envie sua lista de materiais pelo WhatsApp e nossa equipe separa tudo com agilidade para retirar em loja ou solicitar a entrega.",
    highlights: [
      "Separação por obra ou por etapa",
      "Retirada pronta em até 30 min",
      "Notificação por WhatsApp",
    ],
  },
  {
    icon: Calculator,
    title: "Orçamentista Especializado",
    desc: "Ajuda a calcular a quantidade exata de cada material para sua obra, evitando sobras e desperdícios de dinheiro.",
    highlights: [
      "Cálculo por projeto ou planta",
      "Indicação de materiais",
      "Sem compromisso de compra",
    ],
  },
  {
    icon: Handshake,
    title: "Condições para Construtores",
    desc: "Programa exclusivo para empreiteiros, construtores e profissionais: preços de atacado e linha de crédito facilitada.",
    highlights: [
      "Crédito à vista e parcelado",
      "Descontos em grandes volumes",
      "Atendimento comercial direto",
    ],
  },
  {
    icon: CreditCard,
    title: "Facilidade de Pagamento",
    desc: "Parcele suas compras do dia a dia em até 10x sem juros e aproveite as melhores taxas da região.",
    highlights: ["10x sem juros no cartão", "Aceitamos Pix e dinheiro", "Cartão de construção"],
  },
  {
    icon: ShieldCheck,
    title: "Garantia e Procedência",
    desc: "Todos os produtos comercializados possuem garantia de fábrica e nota fiscal, com processo de troca simples e transparente.",
    highlights: ["Troca em até 30 dias", "Garantia do fabricante", "Material 100% original"],
  },
];

function ServicosPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  useEffect(() => {
    void fetchFooterSettings()
      .then((settings) => setWhatsappPhone(settings.whatsappPhone))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Top Banner */}
      <div className="bg-primary text-primary-foreground text-[11px] sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4 text-center font-medium">
        Serviços de entrega, orçamento e crédito facilitado em toda a região
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-4">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group">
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

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="hover:text-primary transition-colors">
              Início
            </Link>
            <Link to="/produtos" className="hover:text-primary transition-colors">
              Catálogo
            </Link>
            <Link to="/servicos" className="text-primary font-bold">
              Serviços
            </Link>
            <Link to="/sobre" className="hover:text-primary transition-colors">
              Quem Somos
            </Link>
            <Link to="/contato" className="hover:text-primary transition-colors">
              Contato
            </Link>
          </nav>

          <Button
            asChild
            className="hidden lg:inline-flex rounded-full bg-orange-500 hover:bg-orange-600 text-white gap-2 shadow-sm"
          >
            <a href={buildWhatsAppUrl(whatsappPhone)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="h-4 w-4" />
              Orçamento WhatsApp
            </a>
          </Button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-foreground hover:bg-accent rounded-md"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-b border-border bg-card px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-accent font-medium"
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
                className="px-3 py-2 rounded-md bg-primary/10 text-primary font-bold"
              >
                Serviços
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
            </nav>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="py-10 sm:py-16 lg:py-24 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 sm:space-y-6">
          <Badge className="bg-primary/25 text-primary-foreground border-primary/30 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-semibold">
            Nossos Serviços
          </Badge>
          <h1 className="text-[28px] leading-[1.15] sm:text-5xl lg:text-6xl font-extrabold tracking-tight">
            Muito Além de <span className="text-primary">Vender Materiais</span>
          </h1>
          <p className="text-sm sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Entregas pontuais, consultoria técnica e condições facilitadas de pagamento para você
            construir sem dor de cabeça.
          </p>
          <Button
            asChild
            size="lg"
            className="h-10 sm:h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full gap-2 px-6 sm:px-8 text-xs sm:text-sm shadow-lg mt-2 sm:mt-4"
          >
            <Link to="/contato">
              Fale com a Nossa Equipe <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Services Grid */}
      <main className="flex-1 py-11 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          {SERVICES.map((service, i) => {
            const Icon = service.icon;
            return (
              <Card key={i} className="border-border bg-card hover:shadow-xl transition-all group">
                <CardContent className="p-5 sm:p-8 space-y-3 sm:space-y-4">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="p-3 sm:p-4 bg-primary/10 text-primary rounded-2xl group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 transition-all duration-300 shrink-0">
                      <Icon className="h-5 w-5 sm:h-7 sm:w-7" />
                    </div>
                    <h3 className="text-base sm:text-xl font-bold text-foreground transition-colors duration-300 group-hover:text-primary">
                      {service.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {service.desc}
                  </p>
                  <ul className="space-y-1.5 sm:space-y-2 pt-2 border-t border-border">
                    {service.highlights.map((h, hi) => (
                      <li
                        key={hi}
                        className="flex items-center gap-2 text-xs sm:text-sm text-foreground"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary shrink-0" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-10 sm:mt-16 bg-accent/10 border border-accent/20 rounded-2xl p-5 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1.5 sm:space-y-2 text-center md:text-left">
            <h2 className="text-xl sm:text-2xl font-extrabold">
              Precisa de orçamento com entrega rápida?
            </h2>
            <p className="text-xs sm:text-base text-muted-foreground max-w-xl">
              Nossa equipe comercial está pronta para responder suas dúvidas e combinar a entrega na
              sua obra.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 sm:gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="h-10 sm:h-11 px-5 sm:px-8 text-xs sm:text-sm bg-accent hover:bg-accent/90 text-white rounded-full gap-2 shadow-md font-bold"
            >
              <a href={buildWhatsAppUrl(whatsappPhone)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="h-4 w-4 sm:h-5 sm:w-5" /> Chamar no WhatsApp
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-10 sm:h-11 px-5 sm:px-8 text-xs sm:text-sm rounded-full gap-2"
            >
              <Link to="/produtos">
                Ver Catálogo <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
}

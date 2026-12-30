import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Target,
  Eye,
  Heart,
  Award,
  Building2,
  Menu,
  X,
  ArrowRight,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SiteFooter } from "@/components/sections/SiteFooter";

import logoImg from "/uploads/download.png";
import heroImg from "@/assets/hero-home-center.jpg";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Quem Somos | NS Aparecida Home Center em Tucumã–PA" },
      { name: "description", content: "Conheça a NS Aparecida Home Center, loja de materiais de construção e produtos para reforma com atendimento em Tucumã, Pará." },
    ],
    links: [{ rel: "canonical", href: "https://ns-aparecida-live.vercel.app/sobre" }],
  }),
  component: SobrePage,
});

const VALUES = [
  {
    icon: Target,
    title: "Qualidade Inegociável",
    desc: "Trabalhamos apenas com marcas líderes do mercado e fornecedores auditados. Cada item vendido passa pelo nosso controle de qualidade.",
  },
  {
    icon: Heart,
    title: "Atendimento Humano",
    desc: "Entendemos que cada obra tem um momento único. Nossa equipe escuta, orienta e acompanha o cliente do orçamento à entrega final.",
  },
  {
    icon: Award,
    title: "Transparência",
    desc: "Preços claros, notas fiscais para todas as compras e processos de troca simples e rápidos. Nada de letras miúdas.",
  },
  {
    icon: Building2,
    title: "Foco na Obra",
    desc: "Somos especialistas em construção e reforma: nossos vendedores entendem de materiais, medidas e etapas da obra de verdade.",
  },
];

function SobrePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <div className="bg-primary text-primary-foreground text-[11px] sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4 text-center font-medium">
        Nossa história, nossos valores e nosso compromisso com a sua obra
      </div>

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
            <Link to="/servicos" className="hover:text-primary transition-colors">
              Serviços
            </Link>
            <Link to="/sobre" className="text-primary font-bold">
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
            <a href="https://wa.me/" target="_blank" rel="noopener noreferrer">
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
                className="px-3 py-2 rounded-md hover:bg-accent font-medium"
              >
                Serviços
              </Link>
              <Link
                to="/sobre"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md bg-primary/10 text-primary font-bold"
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
      <section className="py-10 sm:py-20 lg:py-28 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div className="space-y-4 sm:space-y-6">
              <Badge className="bg-primary/20 text-primary font-bold px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs">
                Quem Somos
              </Badge>
              <h1 className="text-[28px] leading-[1.15] sm:text-5xl font-extrabold tracking-tight">
                Construindo a Região com <span className="text-primary">Confiança</span> e Trabalho
              </h1>
              <p className="text-sm sm:text-lg text-muted-foreground leading-relaxed">
                A NS Aparecida nasceu para ser a casa de quem constrói e reforma na região.
                Começamos como uma loja de bairro dedicada a quem fazia sua obra própria, e hoje
                somos referência em materiais de construção, ferramentas e utilidades para lares.
              </p>
              <p className="text-sm sm:text-lg text-muted-foreground leading-relaxed">
                Nosso compromisso é simples: ser a loja onde o cliente resolve tudo em uma parada —
                do cimento à tinta final — com atendimento que entende de obra e entrega que cumpre
                o combinado.
              </p>
              <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-border">
                <div>
                  <p className="text-xl sm:text-3xl font-bold text-primary">15</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground">
                    Anos de experiência
                  </p>
                </div>
                <div>
                  <p className="text-xl sm:text-3xl font-bold text-primary">+30</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground">Marcas parceiras</p>
                </div>
                <div>
                  <p className="text-xl sm:text-3xl font-bold text-primary">+5.000</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground">Obras atendidas</p>
                </div>
              </div>
            </div>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-primary/10">
              <img
                src={heroImg}
                alt="Loja NS Aparecida"
                className="w-full h-56 sm:h-[420px] object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/80 to-transparent p-4 sm:p-6">
                <p className="text-white font-bold text-base sm:text-lg">Nosso showroom completo</p>
                <p className="text-slate-300 text-[11px] sm:text-xs">
                  Espaço amplo com orientação técnica para todas as etapas da obra.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-11 sm:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-4 sm:gap-8">
            <Card className="group border-border bg-card hover:shadow-xl transition-all duration-300">
              <CardContent className="p-5 sm:p-8 space-y-3 sm:space-y-4">
                <div className="p-3 sm:p-4 bg-primary/10 text-primary rounded-2xl w-fit transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Target className="h-6 w-6 sm:h-8 sm:w-8" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold transition-colors duration-300 group-hover:text-primary">
                  Nossa Missão
                </h2>
                <p className="text-xs sm:text-base text-muted-foreground leading-relaxed">
                  Facilitar a vida de quem constrói, reforma e decora, unindo a maior variedade de
                  produtos da região a um atendimento técnico de verdade e à entrega mais confiável.
                </p>
              </CardContent>
            </Card>

            <Card className="group border-border bg-card hover:shadow-xl transition-all duration-300">
              <CardContent className="p-5 sm:p-8 space-y-3 sm:space-y-4">
                <div className="p-3 sm:p-4 bg-primary/10 text-primary rounded-2xl w-fit transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Eye className="h-6 w-6 sm:h-8 sm:w-8" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold transition-colors duration-300 group-hover:text-primary">
                  Nossa Visão
                </h2>
                <p className="text-xs sm:text-base text-muted-foreground leading-relaxed">
                  Ser o Home Center de referência na região, reconhecido pela qualidade dos
                  produtos, pela facilidade de compra e pelo compromisso com o fim de cada obra.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-11 sm:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-16 space-y-2.5 sm:space-y-4">
            <Badge className="bg-primary/20 text-primary font-bold px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs">
              Nossos Valores
            </Badge>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              O Que Guia Nosso Trabalho
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {VALUES.map((val, i) => {
              const Icon = val.icon;
              return (
                <div
                  key={i}
                  className="group bg-card border border-border rounded-2xl p-4 sm:p-6 space-y-3 sm:space-y-4 hover:border-primary/40 hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 ease-out shadow-xs"
                >
                  <div className="p-2.5 sm:p-3 bg-primary/10 text-primary rounded-xl w-fit transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <h3 className="font-bold text-base sm:text-lg transition-colors duration-300 group-hover:text-primary">
                    {val.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-11 sm:py-16 bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 sm:space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Vamos construir juntos?
          </h2>
          <p className="text-xs sm:text-base text-muted-foreground max-w-xl mx-auto">
            Venha conhecer nossa loja ou mande agora a sua lista de materiais que a gente cuida do
            resto.
          </p>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            <Button
              asChild
              size="lg"
              className="h-10 sm:h-11 px-5 sm:px-8 text-xs sm:text-sm bg-primary hover:bg-primary/90 text-primary-foreground rounded-full gap-2 font-bold shadow-md"
            >
              <a href="https://wa.me/" target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="h-4 w-4 sm:h-5 sm:w-5" /> Chamar no WhatsApp
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full gap-2">
              <Link to="/produtos">
                Ver Produtos <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

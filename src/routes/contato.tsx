import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Phone, MapPin, Clock, Menu, X, Send, CheckCircle2, Mail, Navigation } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { SiteFooter } from "@/components/sections/SiteFooter";
import {
  createContactMessage,
  fetchFooterSettings,
  buildWhatsAppUrl,
  formatBrazilPhone,
} from "@/lib/db";

import logoImg from "/uploads/download.png";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato e Orçamento | NS Aparecida Home Center – Tucumã" },
      { name: "description", content: "Fale com a NS Aparecida Home Center em Tucumã–PA. Tire dúvidas sobre produtos, consulte frete e prazo e solicite orçamento pelo WhatsApp." },
    ],
    links: [{ rel: "canonical", href: "https://ns-aparecida-live.vercel.app/contato" }],
  }),
  component: ContatoPage,
});

function ContatoPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [displayPhone, setDisplayPhone] = useState("");
  useEffect(() => {
    void fetchFooterSettings()
      .then((settings) => {
        setWhatsappPhone(settings.whatsappPhone);
        setDisplayPhone(formatBrazilPhone(settings.whatsappPhone || settings.phone));
      })
      .catch(() => {});
  }, []);
  const [formSent, setFormSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("orçamento");
  const [message, setMessage] = useState("");

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim() || sending) return;
    setSending(true);
    setSendError(null);
    try {
      await createContactMessage({
        name: name.trim(),
        contact: phone.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
      });
      setFormSent(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch {
      setSendError("Erro ao enviar mensagem. Verifique os dados e tente novamente.");
    } finally {
      setSending(false);
    }
  };

  const whatsappHref = buildWhatsAppUrl(whatsappPhone);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <div className="bg-primary text-primary-foreground text-[11px] sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4 text-center font-medium">
        Estamos prontos para atender você pelo canal que preferir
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
            <Link to="/sobre" className="hover:text-primary transition-colors">
              Quem Somos
            </Link>
            <Link to="/contato" className="text-primary font-bold">
              Contato
            </Link>
          </nav>

          <Button
            asChild
            className="hidden lg:inline-flex rounded-full bg-orange-500 hover:bg-orange-600 text-white gap-2 shadow-sm"
          >
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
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
                className="px-3 py-2 rounded-md hover:bg-accent font-medium"
              >
                Quem Somos
              </Link>
              <Link
                to="/contato"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md bg-primary/10 text-primary font-bold"
              >
                Contato
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 py-10 sm:py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5 sm:space-y-4">
            <Badge className="bg-primary/20 text-primary font-bold px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs">
              Fale Conosco
            </Badge>
            <h1 className="text-[28px] leading-[1.15] sm:text-5xl font-extrabold tracking-tight">
              Vamos Trocar Ideias
            </h1>
            <p className="text-xs sm:text-base text-muted-foreground">
              Tive uma dúvida sobre material, prazo de entrega ou orçamento? A gente responde rápido
              pelo canal que for melhor pra você.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-5 sm:gap-8">
            {/* Contact Cards */}
            <div className="space-y-3.5 sm:space-y-6 lg:col-span-1">
              <Card className="group border-border bg-card hover:shadow-xl transition-all duration-300">
                <CardContent className="p-4 sm:p-6 space-y-3">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="p-2.5 sm:p-3 bg-primary/10 text-primary rounded-xl shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                      <Phone className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold transition-colors duration-300 group-hover:text-primary">
                        Telefone / WhatsApp
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {displayPhone || "(11) 99999-9999"}
                      </p>
                    </div>
                  </div>
                  <Button
                    asChild
                    className="w-full h-9 sm:h-10 text-xs sm:text-sm bg-accent hover:bg-accent/90 text-white rounded-full gap-2"
                  >
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon className="h-4 w-4" /> Abrir WhatsApp
                    </a>
                  </Button>
                </CardContent>
              </Card>

              <Card className="group border-border bg-card hover:shadow-xl transition-all duration-300">
                <CardContent className="p-4 sm:p-6 space-y-3">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="p-2.5 sm:p-3 bg-primary/10 text-primary rounded-xl shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                      <Mail className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold transition-colors duration-300 group-hover:text-primary">
                        E-mail
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground break-all">
                        contato@nsaparecidahomecenter.com.br
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="group border-border bg-card hover:shadow-xl transition-all duration-300">
                <CardContent className="p-4 sm:p-6 space-y-3">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="p-2.5 sm:p-3 bg-primary/10 text-primary rounded-xl shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                      <MapPin className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold transition-colors duration-300 group-hover:text-primary">
                        Endereço da Loja
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Av. Principal, 1000 - Centro - São Paulo / SP
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary shrink-0" />
                    <span>Seg a Sex: 07:30 às 18:00 &middot; Sáb: 08:00 às 14:00</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Form */}
            <div className="lg:col-span-2">
              <div className="bg-card border border-border rounded-2xl p-5 sm:p-10 shadow-lg h-full flex flex-col">
                <div className="space-y-1.5 sm:space-y-2 mb-5 sm:mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold">Mande uma Mensagem</h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Preencha os campos abaixo e retornaremos em até um dia útil.
                  </p>
                </div>

                {formSent ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-8">
                    <CheckCircle2 className="h-14 w-14 text-primary" />
                    <h3 className="text-xl font-bold">Mensagem enviada!</h3>
                    <p className="text-muted-foreground text-sm max-w-sm">
                      Obrigado pelo contato. Nossa equipe comercial vai responder em breve.
                    </p>
                    <Button variant="outline" onClick={() => setFormSent(false)}>
                      Enviar outra mensagem
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-5 flex-1">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label htmlFor="nome" className="text-sm font-medium">
                          Nome *
                        </label>
                        <Input
                          id="nome"
                          placeholder="Seu nome completo"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          className="bg-muted/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="telefone" className="text-sm font-medium">
                          Telefone / WhatsApp *
                        </label>
                        <Input
                          id="telefone"
                          placeholder="(11) 98888-8888"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                          className="bg-muted/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium">
                        E-mail (opcional)
                      </label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="voce@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="bg-muted/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="assunto" className="text-sm font-medium">
                        Assunto
                      </label>
                      <select
                        id="assunto"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full rounded-md border border-input bg-muted/50 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="orçamento">Solicitar Orçamento</option>
                        <option value="entrega">Dúvida sobre Entrega</option>
                        <option value="produto">Informação de Produto</option>
                        <option value="parceria">Proposta de Parceria</option>
                        <option value="outro">Outro assunto</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="mensagem" className="text-sm font-medium">
                        Mensagem *
                      </label>
                      <Textarea
                        id="mensagem"
                        placeholder="Conte para a gente como podemos ajudar: lista de materiais, prazos, endereço da obra..."
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                        className="bg-muted/50 resize-none"
                      />
                    </div>

                    {sendError && <p className="text-xs text-destructive">{sendError}</p>}

                    <Button
                      type="submit"
                      disabled={sending}
                      size="lg"
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 rounded-full gap-2 shadow-md"
                    >
                      <Send className="h-5 w-5" /> {sending ? "Enviando..." : "Enviar Mensagem"}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Map / CTA */}
      <section className="py-11 sm:py-16 bg-background border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3.5 sm:space-y-5">
          <Navigation className="h-8 w-8 sm:h-10 sm:w-10 text-primary mx-auto" />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Venha nos Visitar</h2>
          <p className="text-xs sm:text-base text-muted-foreground max-w-xl mx-auto">
            Nossa loja está aberta todos os dias em horário comercial. Traga sua planta, sua lista
            de materiais ou até mesmo um projeto pronto, e vamos calcular juntos.
          </p>
          <Button
            asChild
            size="lg"
            className="h-10 sm:h-11 px-5 sm:px-8 text-xs sm:text-sm bg-accent hover:bg-accent/90 text-white rounded-full gap-2 shadow-md font-bold"
          >
            <a
              href="https://maps.google.com/maps/search/Av.+Principal+1000"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin className="h-4 w-4 sm:h-5 sm:w-5" /> Como Chegar
            </a>
          </Button>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

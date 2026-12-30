import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  MapPin,
  Clock,
  Mail,
  Phone,
  Facebook,
  Instagram,
  Youtube,
  Sparkles,
  ChevronRight,
  Send,
  CheckCircle2,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  subscribeNewsletter,
  fetchFooterSettings,
  buildWhatsAppUrl,
  DEFAULT_FOOTER_SETTINGS,
  type FooterSettings,
} from "@/lib/db";
import logoImg from "/uploads/download.png";

export function SiteFooter() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSaving, setNewsletterSaving] = useState(false);
  const [newsletterFeedback, setNewsletterFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [currentYear, setCurrentYear] = useState(2026);
  const [footerSettings, setFooterSettings] = useState<FooterSettings>(DEFAULT_FOOTER_SETTINGS);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
    void fetchFooterSettings()
      .then(setFooterSettings)
      .catch(() => setFooterSettings(DEFAULT_FOOTER_SETTINGS));
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || newsletterSaving) return;
    setNewsletterSaving(true);
    setNewsletterFeedback(null);
    try {
      await subscribeNewsletter(newsletterEmail);
      setNewsletterFeedback({
        type: "success",
        text: "Inscrição realizada! Você receberá nossas ofertas.",
      });
      setNewsletterEmail("");
    } catch (err) {
      setNewsletterFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Não foi possível realizar a inscrição. Tente novamente.",
      });
    } finally {
      setNewsletterSaving(false);
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80">
      {/* Top CTA bar */}
      <div className="bg-gradient-to-r from-primary/20 via-slate-900 to-slate-950 border-b border-slate-800/50 py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-extrabold text-white tracking-tight">
              Fale com a nossa equipe agora
            </h3>
            <p className="text-slate-400 text-sm mt-1">
              Orçamento rápido pelo WhatsApp ou visite a loja física
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Button
              asChild
              className="bg-primary hover:bg-primary/80 text-primary-foreground rounded-full font-bold gap-2"
            >
              <a
                href={buildWhatsAppUrl(footerSettings.whatsappPhone)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="h-4 w-4" /> Chamar no WhatsApp
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-slate-600 text-slate-200 hover:bg-slate-800 rounded-full gap-2"
            >
              <a
                href="https://ns-aparecida-live.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Simular Cores <ChevronRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Main columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <img
              src={logoImg}
              alt="NS Aparecida"
              className="h-12 w-12 object-contain rounded-lg bg-white/5 p-1"
            />
            <div>
              <p className="font-bold text-white text-lg tracking-tight leading-tight">
                NS APARECIDA
              </p>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Home Center</p>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            Mais de 15 anos servindo quem constrói, reforma e decora. Qualidade, preço justo e
            entrega que cumpre o combinado.
          </p>
          <div className="flex gap-3 pt-2">
            <Button
              asChild
              size="icon"
              variant="outline"
              className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white rounded-full"
            >
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </Button>
            <Button
              asChild
              size="icon"
              variant="outline"
              className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white rounded-full"
            >
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </Button>
            <Button
              asChild
              size="icon"
              variant="outline"
              className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white rounded-full"
            >
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>

        <div className="space-y-5">
          <h4 className="text-white font-semibold text-sm uppercase tracking-wider">
            Navegação & Seções
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/" className="flex items-center gap-1.5 hover:text-white transition-colors">
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Início
              </Link>
            </li>
            <li>
              <Link
                to="/departamentos"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Departamentos
              </Link>
            </li>
            <li>
              <Link
                to="/produtos"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Catálogo de Produtos
              </Link>
            </li>
            <li>
              <Link
                to="/orcamento"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Montador de Orçamento
              </Link>
            </li>
            <li>
              <Link
                to="/simulador-cores"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Simulador de Cores
              </Link>
            </li>
            <li>
              <Link
                to="/como-comprar"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Como Comprar
              </Link>
            </li>
            <li>
              <Link
                to="/depoimentos"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Avaliações de Clientes
              </Link>
            </li>
            <li>
              <Link
                to="/faq"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Perguntas Frequentes (FAQ)
              </Link>
            </li>
            <li>
              <Link
                to="/servicos"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Serviços & Entrega
              </Link>
            </li>
            <li>
              <Link
                to="/sobre"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Quem Somos
              </Link>
            </li>
            <li>
              <Link
                to="/contato"
                className="flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <ChevronRight className="h-3.5 w-3.5 text-primary/70" /> Contato
              </Link>
            </li>
            <li>
              <Link
                to="/bio"
                className="flex items-center gap-1.5 hover:text-white transition-colors font-semibold text-primary"
              >
                <Sparkles className="h-3.5 w-3.5" /> Central da Loja / Bio
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-5">
          <h4 className="text-white font-semibold text-sm uppercase tracking-wider">
            Atendimento & Horários
          </h4>
          <ul className="space-y-3.5 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-primary/80 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-200">Endereço da Loja</p>
                <p className="text-xs text-slate-400">{footerSettings.address}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-primary/80 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-200">Horário de Funcionamento</p>
                <p className="text-xs text-slate-400">{footerSettings.hours}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="h-4 w-4 text-primary/80 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-200">E-mail Comercial</p>
                <p className="text-xs text-slate-400">{footerSettings.email}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-primary/80 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-200">Telefone / WhatsApp</p>
                <p className="text-xs text-slate-400">
                  {footerSettings.whatsappPhone || footerSettings.phone}
                </p>
              </div>
            </li>
          </ul>
        </div>

        <div className="space-y-5">
          <h4 className="text-white font-semibold text-sm uppercase tracking-wider">Newsletter</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Receba ofertas e lançamentos diretamente no seu e-mail. Sem spam, prometido.
          </p>
          <form onSubmit={handleNewsletter} className="flex gap-2">
            <Input
              type="email"
              required
              placeholder="Seu melhor e-mail"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              disabled={newsletterSaving}
              className="bg-slate-900/60 border-slate-700 text-slate-100 placeholder:text-slate-500 h-10"
            />
            <Button
              type="submit"
              disabled={newsletterSaving}
              className="bg-primary hover:bg-primary/80 text-primary-foreground rounded-full px-3.5 shrink-0"
              aria-label="Assinar newsletter"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          {newsletterFeedback && (
            <p
              className={`text-xs flex items-center gap-1.5 ${newsletterFeedback.type === "success" ? "text-emerald-400" : "text-red-400"}`}
            >
              {newsletterFeedback.type === "success" && (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              )}
              {newsletterFeedback.text}
            </p>
          )}
          <div className="pt-1">
            <p className="text-[11px] text-slate-500">
              Assinatura simples &mdash; cancele quando quiser.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom credits bar */}
      <div className="border-t border-slate-800/60 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="text-slate-400 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <p>© {currentYear} NS Aparecida Home Center. Todos os direitos reservados.</p>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/bio" className="hover:text-white transition-colors">
              Central da Loja / Bio
            </Link>
            <a
              href="https://www.instagram.com/_davhz.xn/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:text-white transition-colors"
            >
              By @_davhz.xn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

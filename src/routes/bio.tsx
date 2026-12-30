import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Sparkles,
  Palette,
  Package,
  Calculator,
  Instagram,
  MapPin,
  ExternalLink,
  Share2,
  Check,
  ArrowLeft,
  ShieldCheck,
  Globe,
  Phone,
  Mail,
  Star,
  Wrench,
  Building2,
  Store,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { DEFAULT_BIO, type BioConfig } from "@/lib/store";
import { getBioButtonVisualClasses, resolveBioButtonStyle } from "@/lib/bio-styles";
import {
  extractSafeGoogleMapsEmbedUrl,
  sanitizeCardImageSrc,
  sanitizeIconImageSrc,
} from "@/lib/bio-media";
import { fetchBioSettings, fetchFooterSettings, buildWhatsAppUrl } from "@/lib/db";
import { AiAssistantChat, OPEN_LIA_CHAT_EVENT } from "@/components/sections/AiAssistantChat";

export const Route = createFileRoute("/bio")({
  head: () => ({
    meta: [
      { title: "Central de Links & Bio | NS Aparecida Home Center" },
      {
        name: "description",
        content:
          "Todos os links oficiais, atendimento da IA Lia, simulador de cores, catálogo e WhatsApp da NS Aparecida Home Center.",
      },
    ],
  }),
  component: BioPage,
});

function BioPage() {
  const [bio, setBio] = useState<BioConfig>(DEFAULT_BIO);
  const [copied, setCopied] = useState(false);
  const [currentYear, setCurrentYear] = useState(2026);
  const [whatsappPhone, setWhatsappPhone] = useState("");

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
    void fetchFooterSettings()
      .then((settings) => setWhatsappPhone(settings.whatsappPhone))
      .catch(() => {});
    void fetchBioSettings()
      .then((data) => setBio(data))
      .catch(() => {});
  }, []);

  const handleShare = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const getIcon = (iconName: string, highlight?: boolean, isOutlineNormal?: boolean) => {
    const baseClass = "h-5 w-5";
    if (highlight) {
      switch (iconName) {
        case "Sparkles":
          return <Sparkles className={`${baseClass} text-white`} />;
        case "Palette":
          return <Palette className={`${baseClass} text-white`} />;
        case "MessageCircle":
          return <WhatsAppIcon className={`${baseClass} text-white`} />;
        case "Package":
          return <Package className={`${baseClass} text-white`} />;
        case "Calculator":
          return <Calculator className={`${baseClass} text-white`} />;
        case "Instagram":
          return <Instagram className={`${baseClass} text-white`} />;
        case "MapPin":
          return <MapPin className={`${baseClass} text-white`} />;
        case "Globe":
          return <Globe className={`${baseClass} text-white`} />;
        case "Phone":
          return <Phone className={`${baseClass} text-white`} />;
        case "Mail":
          return <Mail className={`${baseClass} text-white`} />;
        case "Star":
          return <Star className={`${baseClass} text-white`} />;
        case "Wrench":
          return <Wrench className={`${baseClass} text-white`} />;
        case "Building2":
          return <Building2 className={`${baseClass} text-white`} />;
        case "Store":
          return <Store className={`${baseClass} text-white`} />;
        default:
          return <ExternalLink className={`${baseClass} text-white`} />;
      }
    }

    if (isOutlineNormal) {
      switch (iconName) {
        case "Sparkles":
          return <Sparkles className={`${baseClass} text-current`} />;
        case "Palette":
          return <Palette className={`${baseClass} text-current`} />;
        case "MessageCircle":
          return <WhatsAppIcon className={`${baseClass} text-current`} />;
        case "Package":
          return <Package className={`${baseClass} text-current`} />;
        case "Calculator":
          return <Calculator className={`${baseClass} text-current`} />;
        case "Instagram":
          return <Instagram className={`${baseClass} text-current`} />;
        case "MapPin":
          return <MapPin className={`${baseClass} text-current`} />;
        case "Globe":
          return <Globe className={`${baseClass} text-current`} />;
        case "Phone":
          return <Phone className={`${baseClass} text-current`} />;
        case "Mail":
          return <Mail className={`${baseClass} text-current`} />;
        case "Star":
          return <Star className={`${baseClass} text-current`} />;
        case "Wrench":
          return <Wrench className={`${baseClass} text-current`} />;
        case "Building2":
          return <Building2 className={`${baseClass} text-current`} />;
        case "Store":
          return <Store className={`${baseClass} text-current`} />;
        default:
          return <ExternalLink className={`${baseClass} text-current`} />;
      }
    }

    switch (iconName) {
      case "Sparkles":
        return <Sparkles className={`${baseClass} text-primary`} />;
      case "Palette":
        return <Palette className={`${baseClass} text-primary`} />;
      case "MessageCircle":
        return <WhatsAppIcon className={`${baseClass} text-emerald-600`} />;
      case "Package":
        return <Package className={`${baseClass} text-secondary`} />;
      case "Calculator":
        return <Calculator className={`${baseClass} text-primary`} />;
      case "Instagram":
        return <Instagram className={`${baseClass} text-pink-600`} />;
      case "MapPin":
        return <MapPin className={`${baseClass} text-rose-600`} />;
      case "Globe":
        return <Globe className={`${baseClass} text-secondary`} />;
      case "Phone":
        return <Phone className={`${baseClass} text-emerald-600`} />;
      case "Mail":
        return <Mail className={`${baseClass} text-primary`} />;
      case "Star":
        return <Star className={`${baseClass} text-amber-500`} />;
      case "Wrench":
        return <Wrench className={`${baseClass} text-primary`} />;
      case "Building2":
        return <Building2 className={`${baseClass} text-secondary`} />;
      case "Store":
        return <Store className={`${baseClass} text-primary`} />;
      default:
        return <ExternalLink className={`${baseClass} text-primary`} />;
    }
  };

  const renderLinkIcon = (
    link: BioConfig["links"][number],
    effectiveStyle: ReturnType<typeof resolveBioButtonStyle>,
  ) => {
    const safeIconImg = sanitizeIconImageSrc(link.iconImage);
    if (safeIconImg) {
      return (
        <img
          src={safeIconImg}
          alt=""
          referrerPolicy="no-referrer"
          className={
            effectiveStyle === "feature"
              ? "h-6 w-6 object-contain rounded-sm"
              : "h-5 w-5 object-contain rounded-sm"
          }
        />
      );
    }
    return getIcon(link.icon, link.highlight, effectiveStyle === "outline" && !link.highlight);
  };

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col items-center justify-between relative overflow-hidden font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Top brand accent bar matching main site */}
      <div className="w-full bg-primary text-primary-foreground text-xs py-2 px-4 text-center font-medium relative z-10">
        NS Aparecida Home Center &bull; Construção, Reforma e Decoração
      </div>

      {/* Subtle site-consistent ambient shapes */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[640px] h-[320px] bg-primary/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-16 right-0 w-[400px] h-[300px] bg-secondary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full flex-1 flex flex-col items-center justify-between py-8 sm:py-10 px-4 sm:px-6 relative z-10">
        {/* Top Navigation Bar */}
        <div className="w-full max-w-lg flex items-center justify-between mb-8">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="text-foreground hover:text-primary gap-2 bg-card border-border rounded-full px-4 py-2 hover:bg-muted transition-all shadow-xs"
          >
            <Link to="/">
              <ArrowLeft className="h-4 w-4" /> Voltar ao Site
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Button
              onClick={handleShare}
              variant="outline"
              size="sm"
              className="border-border bg-card text-foreground hover:bg-muted rounded-full gap-1.5 text-xs px-3.5 py-2 shadow-xs"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
              {copied ? "Copiado!" : "Compartilhar"}
            </Button>
          </div>
        </div>

        {/* Profile Header & Info */}
        <div className="w-full max-w-lg space-y-6 flex flex-col items-center text-center">
          <div className="relative group">
            <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary/40 via-primary/20 to-secondary/30 opacity-80 blur-md group-hover:opacity-100 transition duration-500" />
            <img
              src={bio.avatar || "/uploads/download.png"}
              alt={bio.title}
              className="relative h-28 w-28 rounded-full object-cover border-4 border-background shadow-lg bg-card ring-1 ring-border"
            />
            <div className="absolute bottom-0 right-0 bg-primary text-primary-foreground p-1.5 rounded-full shadow-md border-2 border-background">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>

          <div className="space-y-2 px-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {bio.title}
            </h1>
            <p className="text-sm text-muted-foreground max-w-xs leading-relaxed mx-auto">
              {bio.subtitle}
            </p>
          </div>

          {/* Quick status indicator */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Loja Aberta &bull; Atendimento Online & Presencial
          </div>

          {/* Links Stack */}
          <div className="w-full space-y-3 pt-2">
            {bio.links.map((link) => {
              if (link.type === "divider") {
                const spacingClass =
                  link.dividerSpacing === "sm"
                    ? "py-1.5"
                    : link.dividerSpacing === "lg"
                      ? "py-6"
                      : "py-3.5";
                const divStyle = link.dividerStyle ?? "solid";
                const trimmedLabel = link.label.trim();
                const lineBorderClass =
                  divStyle === "dashed"
                    ? "border-t border-dashed border-border"
                    : "border-t border-border";

                return (
                  <div
                    key={link.id}
                    className={`w-full flex items-center gap-3 ${spacingClass}`}
                    aria-hidden={!trimmedLabel}
                  >
                    {divStyle === "space" ? (
                      trimmedLabel ? (
                        <span className="mx-auto text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {trimmedLabel}
                        </span>
                      ) : (
                        <span className="block w-full h-1" />
                      )
                    ) : trimmedLabel ? (
                      <>
                        <div className={`flex-1 ${lineBorderClass}`} />
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground shrink-0">
                          {trimmedLabel}
                        </span>
                        <div className={`flex-1 ${lineBorderClass}`} />
                      </>
                    ) : (
                      <div className={`w-full ${lineBorderClass}`} />
                    )}
                  </div>
                );
              }

              const isInternal = link.url.startsWith("/") || link.url.startsWith("#");
              const isWhatsAppLink = /wa\.me|whatsapp\.com/i.test(link.url);
              const linkHref = isWhatsAppLink ? buildWhatsAppUrl(whatsappPhone) : link.url;
              const effectiveStyle = resolveBioButtonStyle(link.style, bio.buttonStyle);
              const btnStyles = getBioButtonVisualClasses(effectiveStyle, link.highlight);
              const focusRoundedClass = effectiveStyle === "pill" ? "rounded-full" : "rounded-2xl";

              const safeMapUrl =
                effectiveStyle === "feature"
                  ? extractSafeGoogleMapsEmbedUrl(link.cardMapUrl)
                  : null;
              const safeCardImage =
                effectiveStyle === "feature" && !safeMapUrl
                  ? sanitizeCardImageSrc(link.cardImage)
                  : null;

              const featureFallbackText =
                link.url === "#ia"
                  ? "Atendimento imediato com nossa assistente virtual."
                  : link.url.startsWith("/")
                    ? "Acesse esta seção da NS Aparecida Home Center."
                    : "Acesse nosso canal oficial para saber mais.";

              const renderClickableWrapper = (children: React.ReactNode, extraClass = "") => {
                if (link.url === "#ia") {
                  return (
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_LIA_CHAT_EVENT))}
                      className={`block w-full text-left cursor-pointer transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary ${focusRoundedClass} ${extraClass}`}
                    >
                      {children}
                    </button>
                  );
                }

                if (isInternal) {
                  return (
                    <Link
                      to={link.url as "/"}
                      className={`block w-full transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary ${focusRoundedClass} ${extraClass}`}
                    >
                      {children}
                    </Link>
                  );
                }

                return (
                  <a
                    href={linkHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`block w-full transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary ${focusRoundedClass} ${extraClass}`}
                  >
                    {children}
                  </a>
                );
              };

              if (effectiveStyle === "feature" && safeMapUrl) {
                return (
                  <div
                    key={link.id}
                    className={`w-full p-5 transition-all duration-200 flex flex-col gap-3.5 text-left relative overflow-hidden ${btnStyles.container}`}
                  >
                    {renderClickableWrapper(
                      <div className="space-y-3.5 group">
                        <div className="flex items-start justify-between gap-3">
                          <div
                            className={`p-3 transition-colors duration-200 ${btnStyles.iconBox}`}
                          >
                            {renderLinkIcon(link, effectiveStyle)}
                          </div>
                          <span
                            className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                              link.highlight
                                ? "bg-white/15 text-white"
                                : "bg-muted text-muted-foreground group-hover:text-primary"
                            }`}
                          >
                            Mapa
                          </span>
                        </div>

                        <div className="space-y-1">
                          <h2 className="font-bold text-base sm:text-lg tracking-tight leading-snug">
                            {link.label}
                          </h2>
                          <p
                            className={`text-xs sm:text-sm leading-relaxed ${
                              link.highlight ? "text-white/90" : "text-muted-foreground"
                            }`}
                          >
                            {link.description?.trim() || featureFallbackText}
                          </p>
                        </div>
                      </div>,
                    )}

                    <div
                      className={`w-full h-[340px] sm:h-[400px] rounded-xl overflow-hidden border bg-muted ${
                        link.highlight ? "border-white/25" : "border-border"
                      }`}
                    >
                      <iframe
                        src={safeMapUrl}
                        title={link.label}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    </div>

                    {renderClickableWrapper(
                      <div
                        className={`pt-3 border-t flex items-center justify-between text-xs font-semibold group ${
                          link.highlight
                            ? "border-white/20 text-white"
                            : "border-border text-primary"
                        }`}
                      >
                        <span>Clique para abrir</span>
                        <ExternalLink
                          className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 ${btnStyles.arrow}`}
                        />
                      </div>,
                    )}
                  </div>
                );
              }

              const buttonContent =
                effectiveStyle === "feature" ? (
                  <div
                    className={`w-full p-5 transition-all duration-200 flex flex-col gap-3.5 text-left group relative overflow-hidden ${btnStyles.container}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className={`p-3 transition-colors duration-200 ${btnStyles.iconBox}`}>
                        {renderLinkIcon(link, effectiveStyle)}
                      </div>
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md ${
                          link.highlight
                            ? "bg-white/15 text-white"
                            : "bg-muted text-muted-foreground group-hover:text-primary"
                        }`}
                      >
                        {link.highlight ? "Destaque" : "Card"}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h2 className="font-bold text-base sm:text-lg tracking-tight leading-snug">
                        {link.label}
                      </h2>
                      <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                          link.highlight ? "text-white/90" : "text-muted-foreground"
                        }`}
                      >
                        {link.description?.trim() || featureFallbackText}
                      </p>
                    </div>

                    {safeCardImage && (
                      <div
                        className={`w-full aspect-[16/9] rounded-xl overflow-hidden border bg-muted ${
                          link.highlight ? "border-white/25" : "border-border"
                        }`}
                      >
                        <img
                          src={safeCardImage}
                          alt={link.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div
                      className={`pt-3 border-t flex items-center justify-between text-xs font-semibold ${
                        link.highlight ? "border-white/20 text-white" : "border-border text-primary"
                      }`}
                    >
                      <span>Clique para abrir</span>
                      <ExternalLink
                        className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 ${btnStyles.arrow}`}
                      />
                    </div>
                  </div>
                ) : (
                  <div
                    className={`w-full p-4 transition-all duration-200 flex items-center justify-between group relative overflow-hidden ${btnStyles.container}`}
                  >
                    <div className="flex items-center gap-3.5 relative z-10">
                      <div className={`p-2.5 transition-colors duration-200 ${btnStyles.iconBox}`}>
                        {renderLinkIcon(link, effectiveStyle)}
                      </div>
                      <span className="font-semibold text-sm sm:text-base text-left tracking-tight">
                        {link.label}
                      </span>
                    </div>
                    <div
                      className={`p-1.5 rounded-lg transition-transform duration-200 group-hover:translate-x-0.5 ${btnStyles.arrow}`}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </div>
                  </div>
                );

              return <div key={link.id}>{renderClickableWrapper(buttonContent)}</div>;
            })}
          </div>

          {/* Quick Contact Info Card */}
          {bio.contactCard?.enabled !== false && (
            <div className="pt-3 w-full">
              <div className="bg-card border border-border rounded-2xl p-4 text-center space-y-1.5 shadow-xs">
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">
                  {bio.contactCard?.title || "Central de Atendimento"}
                </p>
                <p className="text-sm font-bold text-foreground">
                  {bio.contactCard?.phoneLine || "(11) 99999-9999 • São Paulo / SP"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {bio.contactCard?.hoursLine || "Segunda a Sábado: 08h às 18h"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer / Developer Credits */}
        <footer className="w-full max-w-lg pt-8 text-center text-xs text-muted-foreground space-y-2 border-t border-border mt-10">
          <p>&copy; {currentYear} NS Aparecida Home Center. Todos os direitos reservados.</p>
          <p>
            Desenvolvido com excelência &mdash;{" "}
            <a
              href="https://www.instagram.com/_davhz.xn/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              By @_davhz.xn
            </a>
          </p>
        </footer>
      </div>

      <AiAssistantChat />
    </div>
  );
}

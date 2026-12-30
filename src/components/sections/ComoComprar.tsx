import { Search, ShoppingCart, Truck, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Badge } from "@/components/ui/badge";

const STEPS = [
  {
    icon: Search,
    title: "Busque os Produtos",
    desc: "Navegue por nosso catálogo online ou fale com um de nossos consultores para encontrar os materiais certos para sua obra.",
  },
  {
    icon: ShoppingCart,
    title: "Monte sua Cesta",
    desc: "Aproveite os melhores preços e monte a sua lista de materiais com toda a segurança de procedência.",
  },
  {
    icon: WhatsAppIcon,
    title: "Solicite via WhatsApp",
    desc: "Mande sua lista para o nosso atendimento comercial e receba o orçamento em poucos minutos.",
  },
  {
    icon: Truck,
    title: "Receba na Obra",
    desc: "Fazemos a entrega na porta da sua obra ou loja com a rapidez e pontualidade que você precisa.",
  },
];

export function ComoComprar() {
  return (
    <section id="como-comprar" className="py-11 sm:py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-16 space-y-2 sm:space-y-3">
          <Badge className="bg-primary/20 text-primary font-bold px-3 py-1">Simples e Rápido</Badge>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Como Comprar na NS Aparecida
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Siga 4 passos simples para ter seu material na obra sem complicação.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={i}
                className="group relative p-4 sm:p-6 rounded-2xl border border-border bg-card hover:border-primary/50 hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 ease-out shadow-xs text-center flex flex-col items-center space-y-3 sm:space-y-4"
              >
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 text-2xl sm:text-3xl font-extrabold text-muted/50 select-none transition-colors duration-300 group-hover:text-primary/20">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="p-3 sm:p-4 bg-primary/10 text-primary rounded-2xl mt-2 sm:mt-4 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-5 w-5 sm:h-7 sm:w-7" />
                </div>
                <h3 className="font-bold text-foreground text-base sm:text-lg transition-colors duration-300 group-hover:text-primary">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {step.desc}
                </p>
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute left-[calc(50%+40px)] top-1/2 -translate-y-1/2 w-[calc(100%-80px)] h-px bg-border" />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 sm:mt-12 text-center">
          <Link
            to="/orcamento"
            className="group inline-flex items-center font-bold text-primary hover:underline gap-2 text-sm sm:text-base transition-all duration-200 hover:-translate-y-0.5"
          >
            Comece agora o seu Orçamento{" "}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

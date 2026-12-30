import { useState, useEffect } from "react";
import { Star, Quote, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { saveStoredTestimonials, type Testimonial } from "@/lib/store";
import { subscribeTestimonials, dbTestimonialToStoreTestimonial } from "@/lib/db";

export function Depoimentos() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeTestimonials((dbList) => {
      const mapped = dbList.map(dbTestimonialToStoreTestimonial);
      setTestimonials(mapped);
      saveStoredTestimonials(mapped);
    });
    return unsubscribe;
  }, []);

  const listToRender = testimonials;

  return (
    <section id="depoimentos" className="py-11 sm:py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-16 space-y-2 sm:space-y-3">
          <Badge className="bg-primary/20 text-primary font-bold px-3 py-1">Prova Social</Badge>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            O Que Nossos Clientes Dizem
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Milhares de obras entregues com nossos materiais em toda a região.
          </p>
        </div>

        <style>{`
          @keyframes testimonials-marquee {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
          }
          @keyframes verified-pulse {
            0%, 100% {
              transform: scale(1);
              filter: drop-shadow(0 0 0 currentColor);
            }
            50% {
              transform: scale(1.18);
              filter: drop-shadow(0 0 4px currentColor);
            }
          }
          .verified-check {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            transform-origin: center;
            animation: verified-pulse 1.6s ease-in-out infinite;
          }
          .testimonials-marquee-track {
            display: flex;
            width: max-content;
            animation: testimonials-marquee 55s linear infinite;
            will-change: transform;
          }
          .testimonials-marquee-track:hover {
            animation-play-state: paused;
          }
          @media (prefers-reduced-motion: reduce) {
            .testimonials-marquee-track { animation: none; }
            .verified-check { animation: none; }
          }
        `}</style>
        <div className="overflow-hidden" aria-label="Avaliações de clientes em movimento contínuo">
          <div className="testimonials-marquee-track">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex shrink-0 gap-5 sm:gap-7 pr-5 sm:pr-7"
                aria-hidden={copy === 1 ? true : undefined}
              >
                {listToRender.map((t, i) => (
                  <div
                    key={copy + "-" + (t.id || i)}
                    className="w-[250px] sm:w-[340px] bg-card border border-border rounded-2xl p-4 sm:p-8 flex flex-col space-y-3 sm:space-y-4 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40"
                  >
                    <Quote className="h-6 w-6 sm:h-8 sm:w-8 text-primary/30" />
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${s < t.rating ? "fill-primary text-primary" : "text-muted-foreground/30"}`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-foreground leading-relaxed flex-1">{t.content}</p>
                    <div className="flex items-center gap-3 pt-2 border-t border-border">
                      <div className="h-10 w-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-lg shrink-0">
                        {t.initial || (t.name ? t.name.charAt(0).toUpperCase() : "C")}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-foreground flex items-center gap-1.5">
                          {t.name}
                          <span
                            className="verified-check text-primary"
                            aria-label="Cliente verificado"
                          >
                            <BadgeCheck className="h-4 w-4" />
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">{t.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState, useEffect } from "react";
import { Star, Quote, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  getStoredTestimonials,
  saveStoredTestimonials,
  DEFAULT_TESTIMONIALS,
  type Testimonial,
} from "@/lib/store";
import { fetchTestimonials, dbTestimonialToStoreTestimonial } from "@/lib/db";

export function Depoimentos() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(getStoredTestimonials());

  useEffect(() => {
    fetchTestimonials()
      .then((dbList) => {
        if (dbList && dbList.length > 0) {
          const mapped = dbList.map(dbTestimonialToStoreTestimonial);
          setTestimonials(mapped);
          saveStoredTestimonials(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const listToRender = testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS;

  return (
    <section id="depoimentos" className="py-14 sm:py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <Badge className="bg-primary/20 text-primary font-bold px-3 py-1">Prova Social</Badge>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">O Que Nossos Clientes Dizem</h2>
          <p className="text-sm sm:text-base text-muted-foreground">Milhares de obras entregues com nossos materiais em toda a região.</p>
        </div>

        <style>{`
          @keyframes testimonials-marquee {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
          }
          .testimonials-marquee-track {
            display: flex;
            width: max-content;
            animation: testimonials-marquee 55s linear infinite;
            will-change: transform;
          }
          @media (prefers-reduced-motion: reduce) {
            .testimonials-marquee-track { animation: none; }
          }
        `}</style>
        <div className="overflow-hidden" aria-label="Avaliações de clientes em movimento contínuo">
          <div className="testimonials-marquee-track gap-5 sm:gap-7">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex shrink-0 gap-5 sm:gap-7"
                aria-hidden={copy === 1 ? true : undefined}
              >
                {listToRender.map((t, i) => (
                  <div
                    key={copy + "-" + (t.id || i)}
                    className="w-[285px] sm:w-[340px] bg-card border border-border rounded-2xl p-6 sm:p-8 flex flex-col space-y-4 shadow-xs"
                  >
                    <Quote className="h-8 w-8 text-primary/30" />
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
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-label="Cliente verificado" />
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
      </div>
    </section>
  );
}

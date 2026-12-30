import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const QUESTIONS = [
  {
    q: "Fazem entregas em obras?",
    a: "Sim! Nossa frota própria realiza entregas pontuais em toda a região para compras acima de R$ 300. Enviamos a confirmação de data e janela de entrega para o local da obra.",
  },
  {
    q: "Quais são as formas de pagamento?",
    a: "Aceitamos Pix, dinheiro, cartões de crédito e débito com parcelamento em até 10x sem juros, e também cartão de construção para profissionais.",
  },
  {
    q: "Vocês atendem construtores e revendedores?",
    a: "Com certeza. Temos condições especiais, crédito e negociação de grandes volumes para construtores, empreiteiros e profissionais da área.",
  },
  {
    q: "Posso trocar produtos com defeito?",
    a: "Sim. Todos os nossos materiais possuem garantia legal e procedência garantida. O processo de troca é simples, basta apresentar a nota fiscal e o produto em até 30 dias.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-11 sm:py-20 bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-7 sm:mb-12 space-y-2.5 sm:space-y-3">
          <Badge className="bg-primary/20 text-primary font-bold px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs">
            Perguntas Frequentes
          </Badge>
          <h2 className="text-xl sm:text-4xl font-extrabold tracking-tight">
            Tudo que você precisa saber
          </h2>
        </div>

        <div className="space-y-2.5 sm:space-y-4">
          {QUESTIONS.map((item, i) => (
            <div
              key={i}
              className="border border-border rounded-xl bg-card overflow-hidden transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-3.5 sm:p-5 text-left font-bold text-xs sm:text-base hover:bg-muted/50 transition-all duration-200 cursor-pointer gap-3"
                aria-expanded={openIndex === i}
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0 transition-transform ${openIndex === i ? "rotate-180" : ""}`}
                />
              </button>
              {openIndex === i && (
                <div className="px-3.5 sm:px-5 pb-3.5 sm:pb-5 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border pt-3 sm:pt-4">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

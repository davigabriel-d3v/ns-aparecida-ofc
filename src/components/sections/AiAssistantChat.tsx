import { useState, useEffect } from "react";
import { X, Send, Sparkles, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_LIA, type LiaConfig } from "@/lib/store";
import { defaultProductsAsDb, fetchLiaSettings, fetchProducts, type DbProduct } from "@/lib/db";

interface Message {
  sender: "ai" | "user";
  text: string;
  time: string;
}

export const OPEN_LIA_CHAT_EVENT = "ns-open-lia-chat";

export function AiAssistantChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [liaConfig, setLiaConfig] = useState<LiaConfig>(DEFAULT_LIA);
  const [liveProducts, setLiveProducts] = useState<DbProduct[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener(OPEN_LIA_CHAT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_LIA_CHAT_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [config, products] = await Promise.all([
          fetchLiaSettings().catch(() => DEFAULT_LIA),
          fetchProducts().catch(() => []),
        ]);
        if (!active) return;
        setLiaConfig(config);
        setLiveProducts(products.length > 0 ? products : defaultProductsAsDb());
        setMessages((prev) =>
          prev.length === 0
            ? [
                {
                  sender: "ai",
                  text: config.greeting,
                  time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                },
              ]
            : prev,
        );
      } catch {
        if (!active) return;
        setLiveProducts(defaultProductsAsDb());
      }
    };
    void loadData();
    return () => {
      active = false;
    };
  }, [isOpen]);

  const handleSend = (textToSend?: string) => {
    const queryText = textToSend || input;
    if (!queryText.trim()) return;

    const userMsg: Message = {
      sender: "user",
      text: queryText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");

    setTimeout(() => {
      let aiResponse = `Olá! Sou a ${liaConfig.name}. Como posso ajudar com sua obra hoje?`;
      const q = queryText.toLowerCase();

      const matchedQA = liaConfig.customQA.find(
        (qa) => qa.keyword && q.includes(qa.keyword.toLowerCase()),
      );
      const matchedProduct = liveProducts.find((p) =>
        p.name
          .toLowerCase()
          .split(/\s+/)
          .some((word) => word.length > 3 && q.includes(word)),
      );

      if (matchedQA) {
        aiResponse = matchedQA.response;
      } else if (matchedProduct) {
        aiResponse = `Temos ${matchedProduct.name} por ${matchedProduct.price}${matchedProduct.oldPrice ? ` (de ${matchedProduct.oldPrice})` : ""}. ${matchedProduct.desc}`;
      } else if (q.includes("cimento") || q.includes("preço") || q.includes("valor")) {
        aiResponse =
          "O Cimento CP II-Z 50kg está por R$ 34,90 (com desconto para grandes volumes). Temos também argamassas, areia e brita à pronta entrega!";
      } else if (q.includes("entrega") || q.includes("frete") || q.includes("obra")) {
        aiResponse =
          "Fazemos entrega rápida com frota própria em toda a região! Frete grátis para compras acima de R$ 300 com agendamento de horário na sua obra.";
      } else if (
        q.includes("pagamento") ||
        q.includes("cartão") ||
        q.includes("parcelar") ||
        q.includes("juros")
      ) {
        aiResponse =
          "Você pode parcelar suas compras em até 10x sem juros no cartão de crédito, ou pagar via Pix e boleto com condições especiais.";
      } else if (
        q.includes("endereço") ||
        q.includes("onde") ||
        q.includes("loja") ||
        q.includes("horario")
      ) {
        aiResponse =
          "Nossa loja física fica na Av. Principal, 1000 - Centro. Funcionamos de segunda a sexta das 07:30 às 18:00 e aos sábados das 08:00 às 14:00.";
      } else if (q.includes("cor") || q.includes("tinta") || q.includes("simulador")) {
        aiResponse =
          "Temos uma seção dedicada ao nosso Simulador de Cores ao Vivo! Você pode usar a câmera do seu celular para testar cores de tinta na parede em tempo real.";
      }

      const aiMsg: Message = {
        sender: "ai",
        text: aiResponse,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    }, 500);
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="relative bg-primary hover:bg-primary/90 text-primary-foreground p-4 rounded-full shadow-2xl flex items-center gap-3 transition-transform hover:scale-105 group"
            aria-label="Abrir assistente virtual IA Lia"
          >
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
            </span>
            <Sparkles className="h-6 w-6 text-primary-foreground" />
            <span className="hidden sm:inline font-bold text-sm">{liaConfig.name}</span>
          </button>
        )}
      </div>

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[92vw] sm:w-[400px] h-[550px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm flex items-center gap-1.5">
                  Assistente {liaConfig.name}{" "}
                  <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block"></span>
                </h3>
                <p className="text-[11px] text-slate-400">{liaConfig.subtitle}</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Fechar chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-muted/20">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex gap-3 max-w-[85%] ${m.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    m.sender === "user"
                      ? "bg-accent text-white"
                      : "bg-primary text-primary-foreground"
                  }`}
                >
                  {m.sender === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    m.sender === "user"
                      ? "bg-accent text-white rounded-tr-none"
                      : "bg-card border border-border text-foreground rounded-tl-none shadow-xs"
                  }`}
                >
                  <p>{m.text}</p>
                  <span
                    className={`block text-[10px] mt-1 opacity-70 ${m.sender === "user" ? "text-right" : "text-left"}`}
                  >
                    {m.time}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="px-3 py-2 bg-card border-t border-border flex gap-1.5 overflow-x-auto no-scrollbar">
            {liaConfig.quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                className="text-[11px] bg-muted hover:bg-primary/10 hover:text-primary text-muted-foreground px-2.5 py-1 rounded-full whitespace-nowrap transition-colors border border-border"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="p-3 bg-card border-t border-border flex items-center gap-2">
            <Input
              placeholder="Digite sua dúvida..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              className="text-xs sm:text-sm bg-muted/50 rounded-full"
            />
            <Button
              onClick={() => handleSend()}
              size="icon"
              className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 h-10 w-10"
              aria-label="Enviar mensagem"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

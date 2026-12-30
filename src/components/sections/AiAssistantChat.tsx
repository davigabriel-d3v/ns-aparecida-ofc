import { useState, useEffect, useRef } from "react";
import { X, Send, Sparkles, Bot, User, RotateCcw, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LiaMessageContent } from "@/components/chat/LiaMessageContent";
import { DEFAULT_LIA, type LiaConfig } from "@/lib/store";
import { fetchLiaSettings } from "@/lib/db";

interface Message {
  sender: "ai" | "user";
  text: string;
  time: string;
  isError?: boolean;
}

export const OPEN_LIA_CHAT_EVENT = "ns-open-lia-chat";

function currentTimeLabel(): string {
  return new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export function AiAssistantChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [liaConfig, setLiaConfig] = useState<LiaConfig>(DEFAULT_LIA);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener(OPEN_LIA_CHAT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_LIA_CHAT_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    let active = true;
    const loadConfig = async () => {
      try {
        const config = await fetchLiaSettings().catch(() => DEFAULT_LIA);
        if (!active) return;
        setLiaConfig(config);
        setMessages((prev) =>
          prev.length === 0
            ? [
                {
                  sender: "ai",
                  text: config.greeting,
                  time: currentTimeLabel(),
                },
              ]
            : prev,
        );
      } catch {
        if (!active) return;
        setMessages((prev) =>
          prev.length === 0
            ? [
                {
                  sender: "ai",
                  text: DEFAULT_LIA.greeting,
                  time: currentTimeLabel(),
                },
              ]
            : prev,
        );
      }
    };
    void loadConfig();
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending, isOpen]);

  const handleResetChat = () => {
    if (isSending) return;
    setMessages([
      {
        sender: "ai",
        text: liaConfig.greeting || DEFAULT_LIA.greeting,
        time: currentTimeLabel(),
      },
    ]);
    setInput("");
  };

  const handleSend = async (textToSend?: string) => {
    const queryText = (textToSend ?? input).trim();
    if (!queryText || isSending) return;

    const userMsg: Message = {
      sender: "user",
      text: queryText,
      time: currentTimeLabel(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textToSend) setInput("");
    setIsSending(true);

    try {
      const apiMessages = nextMessages
        .filter((m) => !m.isError)
        .slice(-12)
        .map((m) => ({
          role: m.sender === "user" ? ("user" as const) : ("assistant" as const),
          text: m.text,
        }));

      const response = await fetch("/api/lia-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        const errorText =
          data.error ||
          "Não foi possível obter resposta da Lia neste momento. Tente novamente em instantes.";
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text: errorText,
            time: currentTimeLabel(),
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: data.reply as string,
          time: currentTimeLabel(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Erro de conexão ao falar com a Lia. Verifique sua internet e tente novamente.",
          time: currentTimeLabel(),
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="relative bg-primary hover:bg-primary/90 text-primary-foreground p-3 sm:p-4 rounded-full shadow-2xl flex items-center gap-2.5 sm:gap-3 transition-all duration-200 hover:scale-105 hover:-translate-y-0.5 active:scale-95 cursor-pointer group"
            aria-label="Abrir assistente virtual IA Lia"
          >
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
            </span>
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-primary-foreground" />
            <span className="hidden sm:inline font-bold text-sm">{liaConfig.name}</span>
          </button>
        )}
      </div>

      {isOpen && (
        <div className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-24px)] sm:w-[410px] h-[72dvh] sm:h-[570px] max-h-[82vh] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 shrink-0 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm flex items-center gap-1.5 truncate">
                  Assistente {liaConfig.name}{" "}
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 inline-block"></span>
                </h3>
                <p className="text-[11px] text-slate-400 truncate">{liaConfig.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                disabled={isSending}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                aria-label="Reiniciar conversa"
                title="Nova conversa"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                aria-label="Fechar chat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-muted/20">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex gap-2.5 max-w-[88%] ${m.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    m.sender === "user"
                      ? "bg-accent text-white"
                      : m.isError
                        ? "bg-amber-100 text-amber-700"
                        : "bg-primary text-primary-foreground"
                  }`}
                >
                  {m.sender === "user" ? (
                    <User className="h-4 w-4" />
                  ) : m.isError ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>
                <div
                  className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed min-w-0 ${
                    m.sender === "user"
                      ? "bg-accent text-white rounded-tr-none"
                      : m.isError
                        ? "bg-amber-50 border border-amber-200 text-amber-900 rounded-tl-none shadow-xs"
                        : "bg-card border border-border text-foreground rounded-tl-none shadow-xs"
                  }`}
                >
                  {m.sender === "ai" && !m.isError ? (
                    <LiaMessageContent text={m.text} onNavigate={() => setIsOpen(false)} />
                  ) : (
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                  )}
                  <span
                    className={`block text-[10px] mt-1.5 opacity-70 ${m.sender === "user" ? "text-right" : "text-left"}`}
                  >
                    {m.time}
                  </span>
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex gap-2.5 max-w-[85%] mr-auto">
                <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-tl-none bg-card border border-border text-muted-foreground text-xs flex items-center gap-2 shadow-xs">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  <span>{liaConfig.name} está escrevendo...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {liaConfig.quickPrompts.length > 0 && (
            <div className="px-3 py-2 bg-card border-t border-border flex gap-1.5 overflow-x-auto no-scrollbar">
              {liaConfig.quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isSending}
                  onClick={() => void handleSend(prompt)}
                  className="text-[11px] bg-muted hover:bg-primary/10 hover:text-primary text-muted-foreground px-2.5 py-1 rounded-full whitespace-nowrap transition-colors border border-border cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-3 bg-card border-t border-border flex items-center gap-2"
          >
            <Input
              placeholder="Pergunte sobre produtos, preços, entrega..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isSending}
              className="text-xs sm:text-sm bg-muted/50 rounded-full"
            />
            <Button
              type="submit"
              size="icon"
              disabled={isSending || !input.trim()}
              className="rounded-full bg-orange-500 hover:bg-orange-600 text-white shrink-0 h-10 w-10"
              aria-label="Enviar mensagem"
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      )}
    </>
  );
}

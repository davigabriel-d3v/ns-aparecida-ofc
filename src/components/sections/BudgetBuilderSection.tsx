import { useState, useEffect } from "react";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Download,
  CheckCircle2,
  Building2,
  Loader2,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  createQuoteRequest,
  subscribeProducts,
  fetchFooterSettings,
  buildWhatsAppUrl,
  formatNumberToBRL,
  type DbProduct,
} from "@/lib/db";
import { CART_UPDATED_EVENT, getBudgetCart, saveBudgetCart, type CartBudgetItem } from "@/lib/cart";
import logoImg from "/uploads/download.png";

export function BudgetBuilderSection() {
  const [catalogItems, setCatalogItems] = useState<DbProduct[]>([]);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [items, setItems] = useState<CartBudgetItem[]>([]);
  const [customItemName, setCustomItemName] = useState("");
  const [customItemPrice, setCustomItemPrice] = useState("");
  const [customItemQty, setCustomItemQty] = useState(1);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [formattedDate, setFormattedDate] = useState("");
  const [savingQuote, setSavingQuote] = useState(false);
  const [quoteStatusMsg, setQuoteStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setFormattedDate(new Date().toLocaleDateString("pt-BR"));
    void fetchFooterSettings()
      .then((settings) => setWhatsappPhone(settings.whatsappPhone))
      .catch(() => {});
    const stored = getBudgetCart();
    setItems(stored);

    const syncCart = () => {
      setItems(getBudgetCart());
    };
    window.addEventListener(CART_UPDATED_EVENT, syncCart);

    const unsubscribeProducts = subscribeProducts(
      (products) => {
        setCatalogItems(products);
        setCatalogLoading(false);
        setCatalogError("");
      },
      () => {
        setCatalogLoading(false);
        setCatalogError(
          "Não foi possível carregar os produtos. Verifique as permissões de leitura do catálogo no Firebase.",
        );
      },
    );

    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, syncCart);
      unsubscribeProducts();
    };
  }, []);

  const updateAndPersist = (next: CartBudgetItem[]) => {
    setItems(next);
    saveBudgetCart(next);
  };

  const updateQuantity = (id: string, delta: number) => {
    const next = items
      .map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      })
      .filter(Boolean) as CartBudgetItem[];
    updateAndPersist(next);
  };

  const removeItem = (id: string) => {
    updateAndPersist(items.filter((item) => item.id !== id));
  };

  const addCatalogItem = (catItem: DbProduct) => {
    const existing = items.find((i) => i.id === catItem.id || i.name === catItem.name);
    if (existing) {
      updateAndPersist(
        items.map((i) => (i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i)),
      );
    } else {
      updateAndPersist([
        ...items,
        {
          id: catItem.id,
          name: catItem.name,
          category: catItem.category,
          priceNum: catItem.priceNum,
          priceStr: catItem.price,
          quantity: 1,
        },
      ]);
    }
  };

  const addCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItemName.trim()) return;
    const priceNum = parseFloat(customItemPrice.replace(",", ".")) || 0.0;
    const newItem: CartBudgetItem = {
      id: `custom_${Date.now()}`,
      name: customItemName.trim(),
      category: "Personalizado",
      priceNum: Math.max(0, priceNum),
      priceStr: priceNum > 0 ? formatNumberToBRL(priceNum) : "Sob Consulta",
      quantity: Math.max(1, Number(customItemQty) || 1),
    };
    updateAndPersist([...items, newItem]);
    setCustomItemName("");
    setCustomItemPrice("");
    setCustomItemQty(1);
  };

  const subtotal = items.reduce((acc, item) => acc + item.priceNum * item.quantity, 0);

  const handleExportPDF = () => {
    window.print();
  };

  const handleSendWhatsApp = async () => {
    if (items.length === 0 || savingQuote) return;
    if (!clientName.trim() || !clientPhone.trim()) {
      setQuoteStatusMsg({
        type: "error",
        text: "Por favor, informe seu Nome e WhatsApp/Telefone para registrar o orçamento.",
      });
      return;
    }

    setSavingQuote(true);
    setQuoteStatusMsg(null);
    const summaryList = items.map((i) => `${i.quantity}x ${i.name} (${i.priceStr})`).join(", ");
    const totalStr = formatNumberToBRL(subtotal);

    try {
      await createQuoteRequest({
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        clientAddress: clientAddress.trim(),
        itemsText: summaryList,
        items,
        totalEstimate: subtotal,
        source: "budget_builder",
      });
      setQuoteStatusMsg({
        type: "success",
        text: "Orçamento salvo no sistema com sucesso! Abrindo WhatsApp...",
      });
      const msg = `Olá! Meu nome é ${clientName.trim()} (${clientPhone.trim()}). Gostaria de solicitar orçamento para:\n${summaryList}\nTotal Estimado: ${totalStr}\nEndereço de Obra: ${clientAddress.trim() || "Não informado"}`;
      window.open(buildWhatsAppUrl(whatsappPhone, msg), "_blank", "noopener,noreferrer");
    } catch {
      setQuoteStatusMsg({
        type: "error",
        text: "Não foi possível salvar o orçamento no momento. Tente novamente.",
      });
    } finally {
      setSavingQuote(false);
    }
  };

  return (
    <section id="montador-orcamento" className="py-11 sm:py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-16 space-y-2.5 sm:space-y-4">
          <Badge className="bg-primary/20 text-primary font-bold px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs">
            Ferramenta Interativa
          </Badge>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Montador de Orçamento
          </h2>
          <p className="text-xs sm:text-base text-muted-foreground">
            Monte sua cesta de materiais, adicione itens do catálogo ou personalizados e envie ou
            exporte um PDF oficial da NS Aparecida.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          {/* Left Column: Catalog & Add items */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-6">
            <Card className="border-border bg-card shadow-sm">
              <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                <h3 className="font-bold text-base sm:text-lg flex items-center gap-2 text-foreground">
                  <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" /> Adicionar
                  Produtos Rápidos
                </h3>
                <p className="text-xs text-muted-foreground">
                  Clique para adicionar rapidamente ao orçamento:
                </p>
                <div className="grid grid-cols-1 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {catalogLoading ? (
                    <p className="text-xs text-muted-foreground py-4 text-center">
                      Carregando produtos cadastrados...
                    </p>
                  ) : catalogError ? (
                    <p className="text-xs text-destructive py-4 text-center">{catalogError}</p>
                  ) : catalogItems.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4 text-center">
                      Nenhum produto cadastrado no admin ainda.
                    </p>
                  ) : (
                    catalogItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/30 hover:bg-primary/5 transition-colors cursor-pointer"
                        onClick={() => addCatalogItem(item)}
                      >
                        <div>
                          <p className="font-bold text-xs sm:text-sm text-foreground">
                            {item.name}
                          </p>
                          <span className="text-[11px] text-primary font-semibold">
                            {item.price}
                          </span>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-8 rounded-full gap-1 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" /> Adicionar
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card shadow-sm">
              <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                <h3 className="font-bold text-base sm:text-lg text-foreground">
                  Adicionar Item Personalizado
                </h3>
                <form onSubmit={addCustomItem} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Nome do Produto ou Material</label>
                    <Input
                      placeholder="Ex: Areia média (m³), Tijolo..."
                      value={customItemName}
                      onChange={(e) => setCustomItemName(e.target.value)}
                      required
                      className="bg-muted/50 text-xs sm:text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">Preço Unit. (R$)</label>
                      <Input
                        placeholder="Ex: 150,00"
                        value={customItemPrice}
                        onChange={(e) => setCustomItemPrice(e.target.value)}
                        className="bg-muted/50 text-xs sm:text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">Quantidade</label>
                      <Input
                        type="number"
                        min="1"
                        value={customItemQty}
                        onChange={(e) => setCustomItemQty(parseInt(e.target.value, 10) || 1)}
                        className="bg-muted/50 text-xs sm:text-sm"
                      />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2 text-xs sm:text-sm"
                  >
                    <Plus className="h-4 w-4" /> Incluir na Lista
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Cesta / Cart & Client Details */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <Card className="border-border bg-card shadow-lg">
              <CardContent className="p-4 sm:p-8 space-y-5 sm:space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 sm:pb-4">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="p-2.5 sm:p-3 bg-primary/10 text-primary rounded-xl">
                      <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base sm:text-xl">
                        Sua Cesta de Orçamento
                      </h3>
                      <p className="text-[11px] sm:text-xs text-muted-foreground">
                        {items.length} tipo(s) de item(ns) selecionado(s)
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-primary text-primary-foreground font-bold text-[10px] sm:text-sm px-2.5 py-0.5 sm:px-3 sm:py-1">
                    Sem Pagamento Online
                  </Badge>
                </div>

                {/* Items List */}
                <div className="space-y-2.5 sm:space-y-3 max-h-[350px] overflow-y-auto pr-1">
                  {items.length === 0 ? (
                    <div className="text-center py-8 sm:py-12 space-y-2.5 sm:space-y-3">
                      <ShoppingCart className="h-9 w-9 sm:h-12 sm:w-12 text-muted-foreground mx-auto opacity-50" />
                      <p className="font-bold text-sm sm:text-base text-muted-foreground">
                        Sua cesta está vazia
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Adicione produtos do catálogo ou itens personalizados ao lado.
                      </p>
                    </div>
                  ) : (
                    items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 rounded-xl border border-border bg-muted/20 gap-2.5 sm:gap-4"
                      >
                        <div className="space-y-0.5 sm:space-y-1 flex-1 min-w-0">
                          <p className="font-bold text-xs sm:text-sm text-foreground">
                            {item.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-muted-foreground">
                            <span className="text-primary font-semibold">{item.priceStr} un</span>
                            <span>&middot;</span>
                            <span>
                              Subtotal:{" "}
                              <strong className="text-foreground">
                                {formatNumberToBRL(item.priceNum * item.quantity)}
                              </strong>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center border border-border rounded-lg bg-card overflow-hidden">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, -1)}
                              className="px-2.5 py-1 hover:bg-muted text-foreground transition-colors"
                              aria-label="Diminuir quantidade"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs font-bold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, 1)}
                              className="px-2.5 py-1 hover:bg-muted text-foreground transition-colors"
                              aria-label="Aumentar quantidade"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                            aria-label="Remover item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Client Information */}
                <div className="space-y-4 pt-4 border-t border-border">
                  <h4 className="font-bold text-sm text-foreground">
                    Dados para o Orçamento / PDF
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">Nome do Cliente / Responsável *</label>
                      <Input
                        placeholder="Ex: Carlos Silva"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="bg-muted/50 text-xs sm:text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">WhatsApp / Telefone *</label>
                      <Input
                        placeholder="Ex: (11) 98888-8888"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        className="bg-muted/50 text-xs sm:text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Endereço da Obra (Opcional)</label>
                    <Input
                      placeholder="Ex: Rua das Flores, 123 - Centro"
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      className="bg-muted/50 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                {quoteStatusMsg && (
                  <div
                    className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                      quoteStatusMsg.type === "success"
                        ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                        : "bg-destructive/10 border border-destructive/30 text-destructive"
                    }`}
                  >
                    {quoteStatusMsg.type === "success" && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>{quoteStatusMsg.text}</span>
                  </div>
                )}

                {/* Total & Action Buttons */}
                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                      Valor Estimado Total:
                    </span>
                    <span className="text-xl sm:text-3xl font-extrabold text-primary">
                      {formatNumberToBRL(subtotal)}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5 sm:gap-3">
                    <Button
                      type="button"
                      onClick={handleExportPDF}
                      disabled={items.length === 0}
                      size="lg"
                      className="h-10 sm:h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl gap-2 shadow-md text-xs sm:text-sm"
                    >
                      <Download className="h-4 w-4" /> Exportar / Imprimir PDF Oficial
                    </Button>

                    <Button
                      type="button"
                      onClick={handleSendWhatsApp}
                      disabled={items.length === 0 || savingQuote}
                      size="lg"
                      className="h-10 sm:h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl gap-2 shadow-md text-xs sm:text-sm"
                    >
                      {savingQuote ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <WhatsAppIcon className="h-4 w-4" />
                      )}
                      Salvar & Enviar via WhatsApp
                    </Button>
                  </div>
                  <p className="text-[11px] text-center text-muted-foreground">
                    * O orçamento gerado é salvo no nosso sistema e encaminhado para atendimento
                    comercial sem compromisso de pagamento online.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Hidden Print-Only Official PDF Template */}
      <div className="hidden print:block fixed inset-0 bg-white z-[99999] p-8 text-slate-900 font-sans">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-6">
            <div className="flex items-center gap-4">
              <img
                src={logoImg}
                alt="NS Aparecida"
                className="h-16 w-16 object-contain rounded-lg"
              />
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900">
                  NS APARECIDA HOME CENTER
                </h1>
                <p className="text-xs text-slate-600 uppercase tracking-widest font-semibold">
                  Materiais de Construção, Ferramentas e Acabamentos
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Av. Principal, 1000 - Centro - São Paulo / SP &middot; Tel: (11) 99999-9999
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="bg-slate-900 text-white font-bold text-xs px-3 py-1 rounded">
                ORÇAMENTO OFICIAL
              </span>
              <p className="text-xs text-slate-500 mt-2">Data: {formattedDate}</p>
            </div>
          </div>

          <div className="bg-slate-100 p-4 rounded-xl space-y-1 text-sm">
            <p>
              <strong>Cliente:</strong> {clientName || "Cliente Geral"}
            </p>
            <p>
              <strong>Telefone / WhatsApp:</strong> {clientPhone || "Não informado"}
            </p>
            <p>
              <strong>Endereço da Obra:</strong> {clientAddress || "Não informado"}
            </p>
          </div>

          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-slate-900 text-left">
                <th className="py-2.5 px-2">Qtd</th>
                <th className="py-2.5 px-2">Descrição do Material</th>
                <th className="py-2.5 px-2">Categoria</th>
                <th className="py-2.5 px-2 text-right">Preço Unit.</th>
                <th className="py-2.5 px-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((item, index) => (
                <tr key={index}>
                  <td className="py-3 px-2 font-bold">{item.quantity}x</td>
                  <td className="py-3 px-2">{item.name}</td>
                  <td className="py-3 px-2 text-slate-600 text-xs">{item.category}</td>
                  <td className="py-3 px-2 text-right">{item.priceStr}</td>
                  <td className="py-3 px-2 text-right font-bold">
                    {formatNumberToBRL(item.priceNum * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end pt-4 border-t-2 border-slate-900">
            <div className="text-right space-y-1">
              <p className="text-sm text-slate-600">Valor Total Estimado do Orçamento:</p>
              <p className="text-3xl font-extrabold text-slate-900">
                {formatNumberToBRL(subtotal)}
              </p>
            </div>
          </div>

          <div className="pt-12 text-center text-xs text-slate-500 border-t border-slate-200 space-y-1">
            <p>NS Aparecida Home Center — Construindo sonhos com você.</p>
            <p>
              Este documento é um orçamento prévio e os valores estão sujeitos à confirmação em
              estoque na loja física.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

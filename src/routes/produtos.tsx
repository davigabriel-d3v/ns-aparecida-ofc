import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Menu, X, CheckCircle2, Search, ShoppingCart, Filter, ImageOff, RefreshCw
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AiAssistantChat } from "@/components/sections/AiAssistantChat";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { subscribeProducts, type DbProduct } from "@/lib/db";
import { addItemToBudgetCart } from "@/lib/cart";

import logoImg from "/uploads/download.png";

export const Route = createFileRoute("/produtos")({
  component: ProdutosPage,
});

function ProdutosPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(null);
    const unsubscribe = subscribeProducts(
      (dbProducts) => {
        setProducts(dbProducts);
        setIsLoading(false);
        setLoadError(null);
      },
      (error) => {
        setLoadError(error.message || "Não foi possível carregar o catálogo.");
        setIsLoading(false);
      },
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!addedToast) return;
    const timeoutId = window.setTimeout(() => setAddedToast(null), 4000);
    return () => window.clearTimeout(timeoutId);
  }, [addedToast]);

  const categories = Array.from(new Set(products.map((product) => product.category).filter(Boolean)))
    .sort((a, b) => a.localeCompare(b, "pt-BR"));

  const filteredProducts = products.filter((prod) => {
    const matchesCategory = selectedCategory === "all" || prod.category === selectedCategory;
    const normalizedSearch = searchTerm.trim().toLocaleLowerCase("pt-BR");
    const matchesSearch = !normalizedSearch ||
      prod.name.toLocaleLowerCase("pt-BR").includes(normalizedSearch) ||
      (prod.desc || "").toLocaleLowerCase("pt-BR").includes(normalizedSearch) ||
      prod.category.toLocaleLowerCase("pt-BR").includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });

  const handleAdd = (prod: DbProduct) => {
    addItemToBudgetCart({
      id: prod.id,
      name: prod.name,
      category: prod.category,
      priceNum: prod.priceNum,
      priceStr: prod.price,
    });
    setAddedToast(prod.name);
    setTimeout(() => setAddedToast(null), 4000);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <div className="bg-primary text-primary-foreground text-xs sm:text-sm py-2 px-4 text-center font-medium flex flex-wrap items-center justify-center gap-4">
        <span>Entrega rápida em toda a região para compras acima de R$ 300</span>
        <span className="hidden md:inline">|</span>
        <span>Parcele suas compras em até 10x sem juros no cartão</span>
      </div>

      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <img src={logoImg} alt="NS Aparecida Home Center" className="h-12 w-12 object-contain rounded-lg shadow-xs group-hover:scale-105 transition-transform" />
            <div className="flex flex-col">
              <span className="font-bold text-lg sm:text-xl tracking-tight text-foreground leading-tight">NS APARECIDA</span>
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Home Center</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="hover:text-primary transition-colors">Início</Link>
            <Link to="/produtos" className="text-primary font-bold">Catálogo de Produtos</Link>
            <Link to="/servicos" className="hover:text-primary transition-colors">Serviços & Entrega</Link>
            <Link to="/sobre" className="hover:text-primary transition-colors">Quem Somos</Link>
            <Link to="/contato" className="hover:text-primary transition-colors">Contato</Link>
          </nav>

          <div className="hidden lg:flex items-center gap-4">
            <Button asChild className="rounded-full bg-accent hover:bg-accent/90 text-white gap-2 shadow-sm">
              <a href="https://wa.me/" target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="h-4 w-4" />
                Orçamento WhatsApp
              </a>
            </Button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-foreground hover:bg-accent rounded-md"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-b border-border bg-card px-4 py-4 space-y-3 animate-in slide-in-from-top-2">
            <nav className="flex flex-col space-y-2">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-accent font-medium">Início</Link>
              <Link to="/produtos" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-accent font-medium">Catálogo de Produtos</Link>
              <Link to="/servicos" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-accent font-medium">Serviços & Entrega</Link>
              <Link to="/sobre" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-accent font-medium">Quem Somos</Link>
              <Link to="/contato" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-accent font-medium">Contato</Link>
            </nav>
          </div>
        )}
      </header>

      {addedToast && (
        <div className="fixed bottom-6 left-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
          <div className="text-sm">
            <strong>{addedToast}</strong> adicionado!{" "}
            <Link to="/" hash="montador-orcamento" className="text-primary underline font-semibold ml-1">
              Ver Orçamento
            </Link>
          </div>
        </div>
      )}

      <main className="flex-1 py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-10 opacity-0 animate-[fadeIn_0.8s_ease-out_forwards]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-8">
          <div>
            <Badge className="bg-primary/20 text-primary font-bold px-3 py-1 mb-2">Catálogo Completo</Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Nossos Produtos</h1>
            <p className="text-muted-foreground mt-1">Mais de 15.000 itens à pronta entrega para sua construção ou reforma.</p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar produto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-muted/50 rounded-full"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pb-2">
          {[
            { id: "all", label: "Todos os Produtos" },
            ...categories.map((category) => ({ id: category, label: category })),
          ].map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "outline"}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full text-xs sm:text-sm font-medium ${selectedCategory === cat.id ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        {loadError && (
          <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-center space-y-3">
            <p className="font-semibold text-destructive">Não foi possível carregar os produtos.</p>
            <p className="text-sm text-muted-foreground">{loadError}</p>
            <Button variant="outline" onClick={() => window.location.reload()} className="gap-2">
              <RefreshCw className="h-4 w-4" /> Tentar novamente
            </Button>
          </div>
        )}

        {isLoading && !loadError && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6" aria-label="Carregando produtos">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="overflow-hidden rounded-xl border border-border bg-card animate-pulse">
                <div className="h-48 bg-muted" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 rounded bg-muted" />
                  <div className="h-5 w-4/5 rounded bg-muted" />
                  <div className="h-4 w-2/3 rounded bg-muted" />
                  <div className="h-7 w-1/2 rounded bg-muted" />
                  <div className="h-10 rounded-full bg-muted" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && !loadError && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full py-16 text-center space-y-4">
              <Filter className="h-12 w-12 text-muted-foreground mx-auto" />
              <h3 className="text-xl font-bold">Nenhum produto encontrado</h3>
              <p className="text-muted-foreground text-sm">Tente buscar por outro termo ou categoria.</p>
              <Button onClick={() => { setSelectedCategory("all"); setSearchTerm(""); }} variant="outline">
                Limpar Filtros
              </Button>
            </div>
          ) : (
            filteredProducts.map((prod) => (
              <Card key={prod.id} className="overflow-hidden hover:shadow-xl transition-all border-border flex flex-col justify-between bg-card">
                <div>
                  <div className="relative h-48 bg-muted overflow-hidden">
                    {prod.image ? (
                      <img
                        src={prod.image}
                        alt={prod.name}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <ImageOff className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                    {prod.badge && (
                      <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground font-bold border-none shadow-sm">
                        {prod.badge}
                      </Badge>
                    )}
                  </div>
                  <div className="p-5 space-y-2">
                    <span className="text-xs font-semibold text-primary uppercase tracking-wider">{prod.category}</span>
                    <h3 className="font-bold text-foreground line-clamp-2 text-base">{prod.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{prod.desc}</p>
                    <div className="flex items-baseline gap-2 pt-3">
                      <span className="text-2xl font-extrabold text-primary">{prod.price}</span>
                      {prod.oldPrice && <span className="text-xs text-muted-foreground line-through">{prod.oldPrice}</span>}
                    </div>
                  </div>
                </div>
                <div className="p-5 pt-0 space-y-2">
                  <Button onClick={() => handleAdd(prod)} className="w-full rounded-full bg-accent hover:bg-accent/90 text-white gap-2 font-medium shadow-sm active:scale-95 transition-transform">
                    <ShoppingCart className="h-4 w-4" /> Adicionar ao Orçamento
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
        )}
      </main>

      <div className="mt-20 w-full">
        <SiteFooter />
      </div>

      {/* AI Floating Assistant */}
      <AiAssistantChat />
    </div>
  );
}

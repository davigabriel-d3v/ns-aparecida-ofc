import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, CheckCircle2, CreditCard, Filter, Headphones, ImageOff,
  Menu, PackageCheck, Search, ShieldCheck, ShoppingCart, SlidersHorizontal,
  Sparkles, Truck, X, RefreshCw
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

export const Route = createFileRoute("/produtos")({ component: ProdutosPage });

function ProdutosPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeProducts(
      (items) => { setProducts(items); setIsLoading(false); setLoadError(null); },
      (error) => { setLoadError(error.message || "Não foi possível carregar o catálogo."); setIsLoading(false); },
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!addedToast) return;
    const timeoutId = window.setTimeout(() => setAddedToast(null), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [addedToast]);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort((a, b) => a.localeCompare(b, "pt-BR")),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLocaleLowerCase("pt-BR");
    const result = products.filter((p) => {
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      const matchesSearch = !term || [p.name, p.desc || "", p.category].some((v) => v.toLocaleLowerCase("pt-BR").includes(term));
      return matchesCategory && matchesSearch;
    });
    if (sortBy === "name") result.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (sortBy === "price-low") result.sort((a, b) => a.priceNum - b.priceNum);
    if (sortBy === "price-high") result.sort((a, b) => b.priceNum - a.priceNum);
    return result;
  }, [products, selectedCategory, searchTerm, sortBy]);

  const handleAdd = (prod: DbProduct) => {
    addItemToBudgetCart({ id: prod.id, name: prod.name, category: prod.category, priceNum: prod.priceNum, priceStr: prod.price });
    setCartCount((count) => count + 1);
    setAddedToast(prod.name);
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900 flex flex-col font-sans">
      <div className="bg-[#102d25] text-white text-xs sm:text-sm py-2.5 px-4 text-center font-medium">
        <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1"><Truck className="h-4 w-4 text-emerald-300" /> Atendimento próximo, orçamento rápido e entrega para sua obra. <span className="text-emerald-200">Fale com nossa equipe.</span></span>
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img src={logoImg} alt="NS Aparecida Home Center" className="h-11 w-11 object-contain rounded-xl" />
            <span className="flex flex-col"><strong className="text-base sm:text-lg tracking-tight leading-tight">NS APARECIDA</strong><span className="text-[10px] text-slate-500 uppercase tracking-[.2em] font-bold">Home Center</span></span>
          </Link>
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <Link to="/" className="hover:text-emerald-700">Início</Link>
            <Link to="/produtos" className="text-emerald-700">Produtos</Link>
            <Link to="/servicos" className="hover:text-emerald-700">Serviços & Entrega</Link>
            <Link to="/sobre" className="hover:text-emerald-700">Quem Somos</Link>
            <Link to="/contato" className="hover:text-emerald-700">Contato</Link>
          </nav>
          <div className="hidden md:flex items-center gap-2">
            <Link to="/" hash="montador-orcamento" className="relative inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold hover:bg-slate-50">
              <ShoppingCart className="h-4 w-4" /> Meu orçamento
              {cartCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] text-white">{cartCount}</span>}
            </Link>
            <Button asChild className="rounded-full bg-emerald-700 hover:bg-emerald-800 text-white gap-2"><a href="https://wa.me/" target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</a></Button>
          </div>
          <button onClick={() => setMobileMenuOpen((v) => !v)} className="md:hidden p-2 rounded-lg hover:bg-slate-100" aria-label="Abrir menu">{mobileMenuOpen ? <X /> : <Menu />}</button>
        </div>
        {mobileMenuOpen && <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3"><nav className="flex flex-col gap-2 text-sm font-semibold"><Link to="/" onClick={() => setMobileMenuOpen(false)} className="p-2">Início</Link><Link to="/produtos" onClick={() => setMobileMenuOpen(false)} className="p-2 text-emerald-700">Produtos</Link><Link to="/servicos" onClick={() => setMobileMenuOpen(false)} className="p-2">Serviços & Entrega</Link><Link to="/contato" onClick={() => setMobileMenuOpen(false)} className="p-2">Contato</Link></nav><Button asChild className="w-full rounded-full bg-emerald-700"><a href="https://wa.me/" target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a></Button></div>}
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-[#12372c] text-white">
          <div className="absolute inset-0 opacity-25 bg-[url('https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=2000&q=85')] bg-cover bg-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#102d25] via-[#12372c]/95 to-[#12372c]/55" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
            <div className="max-w-2xl">
              <Badge className="mb-5 border border-emerald-300/30 bg-emerald-300/15 text-emerald-100 hover:bg-emerald-300/15"><Sparkles className="h-3 w-3 mr-1" /> Tudo para sua obra</Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.05] tracking-tight">Sua obra começa <span className="text-emerald-300">aqui.</span></h1>
              <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-emerald-50/85">Encontre materiais, ferramentas e soluções para construir, reformar e transformar. Conte com a NS Aparecida em cada etapa.</p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <a href="#catalogo" className="inline-flex justify-center items-center gap-2 rounded-full bg-emerald-400 px-6 py-3.5 font-extrabold text-[#102d25] hover:bg-emerald-300 transition-colors">Explorar produtos <ArrowRight className="h-4 w-4" /></a>
                <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" className="inline-flex justify-center items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 font-bold text-white hover:bg-white/10"><WhatsAppIcon className="h-4 w-4" /> Pedir orçamento</a>
              </div>
              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs sm:text-sm font-medium text-emerald-50/80"><span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300" /> Compra com confiança</span><span className="inline-flex items-center gap-2"><Truck className="h-4 w-4 text-emerald-300" /> Entrega para sua obra</span><span className="inline-flex items-center gap-2"><Headphones className="h-4 w-4 text-emerald-300" /> Atendimento próximo</span></div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl bg-white p-4 sm:p-5 shadow-lg shadow-slate-900/5 border border-slate-100">
            {[{icon:Truck,title:"Entrega",desc:"Consulte sua região"},{icon:CreditCard,title:"Pagamento",desc:"Condições facilitadas"},{icon:PackageCheck,title:"Variedade",desc:"Para toda a sua obra"},{icon:Headphones,title:"Atendimento",desc:"A gente ajuda a escolher"}].map((item) => <div key={item.title} className="flex items-center gap-3 p-2"><div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center"><item.icon className="h-5 w-5" /></div><div><p className="text-sm font-extrabold">{item.title}</p><p className="text-[11px] sm:text-xs text-slate-500">{item.desc}</p></div></div>)}
          </div>
        </section>

        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6"><div><p className="text-xs font-black uppercase tracking-[.2em] text-emerald-700">Compre com praticidade</p><h2 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight">Encontre o que precisa</h2><p className="mt-1 text-sm text-slate-500">Pesquise no catálogo ou navegue pelas categorias.</p></div><a href="https://wa.me/" target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-2">Precisa de ajuda? Fale conosco <ArrowRight className="h-4 w-4" /></a></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[{name:"Materiais para construir",desc:"Do básico ao acabamento",image:"https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80",term:"construção"},{name:"Ferramentas para todo projeto",desc:"Equipamentos para fazer acontecer",image:"https://images.unsplash.com/photo-1581147036324-c1c89c2c8b5c?auto=format&fit=crop&w=900&q=80",term:"ferramentas"},{name:"Acabamento e renovação",desc:"Detalhes que transformam ambientes",image:"https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80",term:"tintas"}].slice(0,2).map((item) => <button key={item.name} onClick={() => { const match = categories.find((c) => c.toLocaleLowerCase("pt-BR").includes(item.term)); if (match) { setSelectedCategory(match); document.getElementById("catalogo")?.scrollIntoView({behavior:"smooth"}); } }} className="group relative h-40 sm:h-48 overflow-hidden rounded-2xl bg-slate-800 text-left"><img src={item.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" onError={(e) => { e.currentTarget.style.display = "none"; }} /><div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 to-slate-950/15" /><div className="relative flex h-full flex-col justify-end p-5 text-white"><span className="text-lg font-black">{item.name}</span><span className="text-xs text-white/75">{item.desc}</span></div></button>)}
          </div>
        </section>

        <section id="catalogo" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-8 pb-16 scroll-mt-28">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div><p className="text-xs font-black uppercase tracking-[.2em] text-emerald-700">Catálogo NS Aparecida</p><h2 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight">Produtos em destaque</h2><p className="mt-1 text-sm text-slate-500">{isLoading ? "Carregando catálogo..." : `${filteredProducts.length} produto(s) encontrado(s)`}</p></div>
              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:w-80"><Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" /><Input placeholder="O que você está procurando?" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="h-11 rounded-xl border-slate-200 bg-slate-50 pl-10" /></div>
                <label className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3"><SlidersHorizontal className="h-4 w-4 text-slate-500" /><select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="h-11 min-w-0 bg-transparent text-sm font-semibold outline-none"><option value="recent">Mais recentes</option><option value="name">Nome A–Z</option><option value="price-low">Menor preço</option><option value="price-high">Maior preço</option></select></label>
              </div>
            </div>
            <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
              <Button variant={selectedCategory === "all" ? "default" : "outline"} onClick={() => setSelectedCategory("all")} className={`shrink-0 rounded-full ${selectedCategory === "all" ? "bg-emerald-700 hover:bg-emerald-800" : "border-slate-200"}`}>Todos os produtos</Button>
              {categories.map((category) => <Button key={category} variant={selectedCategory === category ? "default" : "outline"} onClick={() => setSelectedCategory(category)} className={`shrink-0 rounded-full ${selectedCategory === category ? "bg-emerald-700 hover:bg-emerald-800" : "border-slate-200"}`}>{category}</Button>)}
            </div>
          </div>

          {loadError && <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center space-y-3"><p className="font-bold text-red-800">Não foi possível carregar os produtos.</p><p className="text-sm text-red-700">{loadError}</p><Button variant="outline" onClick={() => window.location.reload()} className="gap-2"><RefreshCw className="h-4 w-4" /> Tentar novamente</Button></div>}
          {isLoading && !loadError && <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({length:8}).map((_,i)=><div key={i} className="overflow-hidden rounded-2xl border bg-white animate-pulse"><div className="h-40 sm:h-52 bg-slate-100"/><div className="p-4 space-y-3"><div className="h-3 w-1/3 rounded bg-slate-100"/><div className="h-5 w-4/5 rounded bg-slate-100"/><div className="h-7 w-1/2 rounded bg-slate-100"/><div className="h-10 rounded-full bg-slate-100"/></div></div>)}</div>}
          {!isLoading && !loadError && (filteredProducts.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center"><Filter className="mx-auto h-10 w-10 text-slate-300"/><h3 className="mt-4 text-lg font-black">Nenhum produto encontrado</h3><p className="mt-1 text-sm text-slate-500">Experimente outro termo ou limpe os filtros.</p><Button variant="outline" className="mt-4 rounded-full" onClick={() => {setSelectedCategory("all");setSearchTerm("");}}>Limpar filtros</Button></div> : <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.map((prod) => <Card key={prod.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl flex flex-col">
              <div className="relative aspect-square overflow-hidden bg-slate-100">
                {prod.image ? <img src={prod.image} alt={prod.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" onError={(e)=>{e.currentTarget.style.display="none";}}/> : <div className="flex h-full items-center justify-center text-slate-300"><ImageOff className="h-10 w-10"/></div>}
                {prod.badge && <Badge className="absolute left-2 top-2 border-0 bg-emerald-700 text-white shadow">{prod.badge}</Badge>}
                <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">{prod.category}</span>
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-4">
                <h3 className="min-h-[2.5rem] text-sm sm:text-base font-extrabold leading-snug text-slate-900 line-clamp-2">{prod.name}</h3>
                {prod.desc && <p className="mt-1 hidden sm:block text-xs leading-relaxed text-slate-500 line-clamp-2">{prod.desc}</p>}
                <div className="mt-auto pt-4"><div className="flex flex-wrap items-baseline gap-2"><span className="text-lg sm:text-xl font-black text-emerald-800">{prod.price}</span>{prod.oldPrice && <span className="text-xs text-slate-400 line-through">{prod.oldPrice}</span>}</div><Button onClick={()=>handleAdd(prod)} className="mt-3 h-10 w-full rounded-full bg-[#12372c] text-xs sm:text-sm font-bold text-white hover:bg-emerald-800"><ShoppingCart className="mr-1.5 h-4 w-4"/> Adicionar</Button></div>
              </div>
            </Card>)}
          </div>)}
        </section>

        <section className="bg-[#e8f2ed]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-6"><div><p className="text-xs font-black uppercase tracking-[.2em] text-emerald-800">Atendimento especializado</p><h2 className="mt-2 max-w-2xl text-2xl sm:text-3xl font-black text-[#12372c]">Não encontrou o que procura?</h2><p className="mt-2 text-sm text-slate-600">Nossa equipe pode ajudar a localizar o material ideal e montar seu orçamento.</p></div><Button asChild className="shrink-0 rounded-full bg-emerald-800 px-6 py-6 text-white hover:bg-emerald-900"><a href="https://wa.me/" target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="mr-2 h-5 w-5"/> Conversar com a equipe <ArrowRight className="ml-2 h-4 w-4"/></a></Button></div>
        </section>
      </main>

      {addedToast && <div className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 z-50 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xl sm:max-w-md"><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600"/><div className="min-w-0 flex-1 text-sm"><strong className="block truncate">{addedToast}</strong><span className="text-slate-500">Adicionado ao seu orçamento.</span></div><Link to="/" hash="montador-orcamento" className="shrink-0 text-xs font-extrabold text-emerald-700 underline">Ver orçamento</Link><button onClick={()=>setAddedToast(null)} aria-label="Fechar aviso"><X className="h-4 w-4 text-slate-400"/></button></div>}
      <SiteFooter />
      <AiAssistantChat />
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/sections/SiteFooter";

export const Route = createFileRoute("/termos-de-uso")({
  head: () => ({
    meta: [
      { title: "Termos de Uso | NS Aparecida Home Center" },
      { name: "description", content: "Consulte as condições de uso do site, catálogo, solicitações de orçamento e atendimento da NS Aparecida Home Center." },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: "https://ns-aparecida-live.vercel.app/termos-de-uso" }],
  }),
  component: TermosDeUsoPage,
});

function TermosDeUsoPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b bg-card"><div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5"><Link to="/" className="font-bold tracking-tight">NS APARECIDA <span className="text-primary">HOME CENTER</span></Link><Link to="/contato" className="text-sm text-primary hover:underline">Fale conosco</Link></div></header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:py-16">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">Condições de navegação e atendimento</p>
        <h1 className="mb-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Termos de Uso</h1>
        <p className="mb-10 text-sm text-muted-foreground">Última atualização: 30 de dezembro de 2026</p>
        <div className="space-y-8 leading-7 text-muted-foreground">
          <section><h2 className="mb-2 text-xl font-bold text-foreground">1. Sobre o site</h2><p>Este site apresenta a NS Aparecida Home Center, seus departamentos, produtos e canais de atendimento. O conteúdo é destinado a informar visitantes e facilitar o contato com a equipe comercial, especialmente para quem está construindo ou reformando em Tucumã e região, no Pará.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">2. Catálogo e informações dos produtos</h2><p>Descrições, imagens, especificações e preços apresentados têm finalidade informativa e podem ser atualizados. A disponibilidade, o preço final, as condições de pagamento, o frete e o prazo de entrega devem ser confirmados diretamente com a equipe antes da conclusão de qualquer pedido.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">3. Orçamentos e pedidos</h2><p>O carrinho, os formulários e os links de WhatsApp permitem enviar listas e solicitações de orçamento. O envio de uma solicitação pelo site não significa, por si só, confirmação de estoque, reserva de mercadoria, contratação ou aceitação de pedido. A equipe confirmará os detalhes e as condições aplicáveis pelo canal de atendimento.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">4. Pagamentos e entrega</h2><p>O site não processa pagamento nem conclui compras diretamente. A forma de pagamento, o custo do frete, a área atendida e a previsão de entrega são informados e combinados no atendimento, conforme os produtos e o endereço da solicitação.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">5. Uso adequado</h2><p>O visitante concorda em utilizar o site de forma lícita, fornecer informações corretas ao solicitar atendimento e não tentar comprometer a disponibilidade, a segurança ou o funcionamento dos serviços digitais.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">6. Conteúdo e propriedade intelectual</h2><p>Textos, identidade visual, marcas, fotografias e demais materiais do site pertencem aos respectivos titulares ou são utilizados com autorização. A reprodução ou utilização comercial sem autorização prévia não é permitida, ressalvadas as hipóteses previstas em lei.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">7. Links externos</h2><p>O site pode direcionar para plataformas de terceiros, como WhatsApp e Instagram. Esses serviços possuem termos, disponibilidade e políticas próprias, pelos quais são responsáveis.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">8. Atualizações e contato</h2><p>Estes termos podem ser atualizados. Em caso de dúvidas sobre produtos, orçamento ou utilização do site, acesse a <Link className="font-semibold text-primary underline" to="/contato">página de contato</Link> ou fale pelo <a className="font-semibold text-primary underline" href="https://wa.me/5594991855391" target="_blank" rel="noreferrer">WhatsApp (94) 99185-5391</a>.</p></section>
          <p className="border-t pt-6 text-sm">Estes termos devem ser interpretados de acordo com a legislação brasileira aplicável, sem afastar direitos assegurados ao consumidor.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

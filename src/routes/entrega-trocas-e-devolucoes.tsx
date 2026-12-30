import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/sections/SiteFooter";

export const Route = createFileRoute("/entrega-trocas-e-devolucoes")({
  head: () => ({
    meta: [
      { title: "Entrega, Trocas e Devoluções | NS Aparecida Home Center" },
      { name: "description", content: "Entenda como consultar frete e prazo de entrega, conferir pedidos e solicitar atendimento sobre trocas e devoluções na NS Aparecida, em Tucumã–PA." },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: "https://ns-aparecida-live.vercel.app/entrega-trocas-e-devolucoes" }],
  }),
  component: EntregaTrocasPage,
});

function EntregaTrocasPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b bg-card"><div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5"><Link to="/" className="font-bold tracking-tight">NS APARECIDA <span className="text-primary">HOME CENTER</span></Link><Link to="/contato" className="text-sm text-primary hover:underline">Fale conosco</Link></div></header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:py-16">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">Informações para sua compra</p>
        <h1 className="mb-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Entrega, Trocas e Devoluções</h1>
        <p className="mb-10 text-sm text-muted-foreground">Última atualização: 30 de dezembro de 2026</p>
        <div className="space-y-8 leading-7 text-muted-foreground">
          <section><h2 className="mb-2 text-xl font-bold text-foreground">1. Área de entrega</h2><p>A NS Aparecida Home Center atende clientes em Tucumã–PA e região. A possibilidade de entrega para cada endereço deve ser confirmada com a equipe antes da confirmação do pedido, pois depende da localização, dos produtos e das condições logísticas.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">2. Frete e prazo</h2><p>O valor do frete e a previsão de entrega são informados sob consulta. Para calcular corretamente, envie o endereço ou a localização da obra, a lista de materiais e, quando possível, a quantidade de cada item. O prazo é combinado após a conferência da disponibilidade e das condições do pedido.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">3. Recebimento dos materiais</h2><p>No recebimento, recomendamos conferir os itens, quantidades e condições aparentes dos produtos junto ao responsável pela entrega. Se notar divergência ou avaria, comunique a equipe assim que possível e guarde o comprovante e os registros relacionados. Essa orientação não limita os direitos previstos na legislação.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">4. Trocas e devoluções</h2><p>Solicitações de troca ou devolução devem ser encaminhadas à equipe com a identificação da compra, nota fiscal ou comprovante e uma descrição do ocorrido. A análise considera o tipo de produto, as condições da compra e os direitos previstos no Código de Defesa do Consumidor e demais normas aplicáveis.</p><p className="mt-3">Nas compras realizadas fora do estabelecimento comercial, o direito de arrependimento será observado quando e conforme previsto na legislação. Produtos com vício ou defeito seguem os prazos e procedimentos legais de garantia.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">5. Como solicitar atendimento</h2><p>Entre em contato pelo <a className="font-semibold text-primary underline" href="https://wa.me/5594991855391" target="_blank" rel="noreferrer">WhatsApp (94) 99185-5391</a> ou pela <Link className="font-semibold text-primary underline" to="/contato">página de contato</Link>. Informe seu nome, número do pedido ou nota fiscal e o motivo da solicitação para agilizar o atendimento.</p></section>
          <p className="border-t pt-6 text-sm">As condições específicas de cada entrega e atendimento são confirmadas com o cliente. Nenhuma disposição desta página reduz direitos garantidos pela legislação brasileira.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

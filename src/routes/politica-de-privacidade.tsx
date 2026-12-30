import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/sections/SiteFooter";

export const Route = createFileRoute("/politica-de-privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade | NS Aparecida Home Center" },
      { name: "description", content: "Saiba como a NS Aparecida Home Center coleta, utiliza e protege dados pessoais enviados pelo site, formulários e canais de atendimento." },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: "https://ns-aparecida-live.vercel.app/politica-de-privacidade" }],
  }),
  component: PoliticaPrivacidadePage,
});

function PoliticaPrivacidadePage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
          <Link to="/" className="font-bold tracking-tight">NS APARECIDA <span className="text-primary">HOME CENTER</span></Link>
          <Link to="/contato" className="text-sm text-primary hover:underline">Fale conosco</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:py-16">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">Privacidade e proteção de dados</p>
        <h1 className="mb-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Política de Privacidade</h1>
        <p className="mb-10 text-sm text-muted-foreground">Última atualização: 30 de dezembro de 2026</p>
        <div className="space-y-8 leading-7 text-muted-foreground">
          <section><h2 className="mb-2 text-xl font-bold text-foreground">1. Quem somos</h2><p>A NS Aparecida Home Center, com atendimento em Tucumã, Pará, respeita a privacidade de quem visita este site e entra em contato com nossa equipe. Esta política explica quais informações podem ser tratadas durante a navegação, solicitação de orçamento e atendimento.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">2. Quais dados podemos receber</h2><p>Podemos receber nome, telefone, endereço de e-mail, conteúdo de mensagens, listas de materiais e informações necessárias para preparar orçamentos ou responder solicitações. Também podem ser tratados dados técnicos básicos de navegação, como informações do dispositivo e registros de acesso, conforme os recursos utilizados no site.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">3. Para que usamos os dados</h2><ul className="list-disc space-y-2 pl-6"><li>Responder dúvidas e solicitações enviadas pelos formulários;</li><li>Preparar e acompanhar orçamentos de produtos e materiais;</li><li>Informar disponibilidade, condições comerciais, frete e prazo após consulta;</li><li>Enviar novidades e ofertas quando houver inscrição voluntária na comunicação;</li><li>Manter a segurança, funcionamento e melhoria do site.</li></ul></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">4. Compartilhamento e serviços externos</h2><p>Os dados podem ser processados por fornecedores tecnológicos necessários à operação do site e do atendimento, como serviços de hospedagem, banco de dados e formulários. Ao escolher conversar pelo WhatsApp ou acessar redes sociais, você também passa a utilizar os serviços e as políticas de privacidade desses respectivos provedores. Não comercializamos dados pessoais.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">5. Armazenamento e segurança</h2><p>Adotamos medidas técnicas e organizacionais razoáveis para proteger as informações. Os dados são mantidos pelo período necessário às finalidades do atendimento, às obrigações aplicáveis e à proteção de direitos, observados os requisitos legais. Nenhum ambiente digital pode oferecer garantia absoluta de segurança.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">6. Seus direitos</h2><p>Nos termos da legislação aplicável, especialmente da Lei Geral de Proteção de Dados (LGPD), você pode solicitar confirmação do tratamento, acesso, correção, informações sobre uso e compartilhamento e, quando cabível, anonimização, bloqueio ou eliminação de dados. A análise de cada solicitação considera as hipóteses legais de conservação.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">7. Cookies e tecnologias semelhantes</h2><p>O site pode utilizar armazenamento local e tecnologias essenciais para manter funcionalidades, preferências e o funcionamento de recursos como o orçamento. Configurações do navegador podem permitir o gerenciamento de cookies, mas a desativação de determinados recursos pode afetar a experiência.</p></section>
          <section><h2 className="mb-2 text-xl font-bold text-foreground">8. Contato sobre privacidade</h2><p>Para dúvidas ou solicitações relacionadas a dados pessoais, fale com a equipe da NS Aparecida pelo <a className="font-semibold text-primary underline" href="https://wa.me/5594991855391" target="_blank" rel="noreferrer">WhatsApp (94) 99185-5391</a> ou pela <Link className="font-semibold text-primary underline" to="/contato">página de contato</Link>.</p></section>
          <p className="border-t pt-6 text-sm">Esta política pode ser atualizada para refletir mudanças nos serviços, nos processos de atendimento ou na legislação. A versão publicada nesta página é a vigente.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

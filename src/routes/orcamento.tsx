import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "./index";

export const Route = createFileRoute("/orcamento")({
  head: () => ({
    meta: [
      { title: "Montador e Solicitação de Orçamento | NS Aparecida Home Center" },
      {
        name: "description",
        content:
          "Monte sua lista de materiais de construção, reforma ou ferramentas e receba o orçamento detalhado em poucos minutos.",
      },
    ],
  }),
  component: () => <HomePage targetSection="orcamento" />,
});

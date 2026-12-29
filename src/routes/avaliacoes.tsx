import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "./index";

export const Route = createFileRoute("/avaliacoes")({
  head: () => ({
    meta: [
      { title: "Avaliações de Clientes | NS Aparecida Home Center" },
      {
        name: "description",
        content:
          "Veja avaliações, depoimentos e opiniões de clientes, mestres de obras e arquitetos sobre nossos produtos e entregas.",
      },
    ],
  }),
  component: () => <HomePage targetSection="depoimentos" />,
});

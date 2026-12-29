import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "./index";

export const Route = createFileRoute("/ofertas")({
  head: () => ({
    meta: [
      { title: "Ofertas e Destaques da Semana | NS Aparecida Home Center" },
      {
        name: "description",
        content:
          "Confira as principais ofertas da semana em cimento, ferramentas, tintas e acabamentos com desconto especial.",
      },
    ],
  }),
  component: () => <HomePage targetSection="ofertas" />,
});

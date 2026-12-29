import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "./index";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Perguntas Frequentes (FAQ) | NS Aparecida Home Center" },
      {
        name: "description",
        content:
          "Tire suas principais dúvidas sobre entrega em obras, formas de pagamento, trocas e garantias de produtos na NS Aparecida.",
      },
    ],
  }),
  component: () => <HomePage targetSection="faq" />,
});

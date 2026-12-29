import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "./index";

export const Route = createFileRoute("/como-comprar")({
  head: () => ({
    meta: [
      { title: "Como Comprar na Loja e Online | NS Aparecida Home Center" },
      {
        name: "description",
        content:
          "Guia simples em 4 passos para comprar seus materiais de construção com segurança, agilidade e entrega pontual.",
      },
    ],
  }),
  component: () => <HomePage targetSection="como-comprar" />,
});

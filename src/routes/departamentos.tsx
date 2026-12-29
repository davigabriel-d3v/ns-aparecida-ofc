import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "./index";

export const Route = createFileRoute("/departamentos")({
  head: () => ({
    meta: [
      { title: "Departamentos & Setores | NS Aparecida Home Center" },
      {
        name: "description",
        content:
          "Explore nossos departamentos: Construção, Ferramentas, Elétrica, Hidráulica, Tintas e Utilidades.",
      },
    ],
  }),
  component: () => <HomePage targetSection="departamentos" />,
});

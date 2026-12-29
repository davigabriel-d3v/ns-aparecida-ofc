import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "./index";

export const Route = createFileRoute("/simulador-cores")({
  head: () => ({
    meta: [
      { title: "Simulador de Cores ao Vivo na Câmera | NS Aparecida Home Center" },
      {
        name: "description",
        content:
          "Aplique mais de 50 cores de tintas diretamente na parede da sua casa usando a câmera do seu celular ou computador.",
      },
    ],
  }),
  component: () => <HomePage targetSection="simulador-cores" />,
});

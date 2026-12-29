import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/$section")({
  head: () => ({
    meta: [
      { title: "Painel Administrativo | NS Aparecida Home Center" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => null,
});

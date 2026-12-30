import { createFileRoute } from "@tanstack/react-router";
import { fetchProducts } from "@/lib/db";

function escapeXml(value: string): string {
  return value.replace(/[<>&"']/g, (character) => {
    const entities: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&apos;",
    };
    return entities[character] ?? character;
  });
}

function absoluteUrl(value: string, origin: string): string {
  if (!value || value.startsWith("data:")) return "";
  try {
    return new URL(value, origin).toString();
  } catch {
    return "";
  }
}

export const Route = createFileRoute("/catalogo-feed.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const origin = new URL(request.url).origin;
          const products = await fetchProducts();
          const items = products
            .map((product) => {
              const imageUrl = absoluteUrl(product.image, origin);
              const productUrl = new URL("/produtos", origin).toString();
              const price = product.priceNum.toFixed(2) + " BRL";
              return `    <item>
      <g:id>${escapeXml(product.id)}</g:id>
      <g:title>${escapeXml(product.name)}</g:title>
      <g:description>${escapeXml(product.desc || product.name)}</g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      ${imageUrl ? `<g:image_link>${escapeXml(imageUrl)}</g:image_link>` : ""}
      <g:availability>in_stock</g:availability>
      <g:condition>new</g:condition>
      <g:price>${escapeXml(price)}</g:price>
      <g:product_type>${escapeXml(product.category)}</g:product_type>
    </item>`;
            })
            .join("\n");
          const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>NS Aparecida Home Center - Catálogo de Produtos</title>
    <link>${escapeXml(origin)}</link>
    <description>Feed de produtos do catálogo NS Aparecida Home Center</description>
${items}
  </channel>
</rss>`;
          return new Response(xml, {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=300, s-maxage=300",
            },
          });
        } catch (error) {
          console.error("Erro ao gerar feed XML do catálogo:", error);
          return new Response("Não foi possível gerar o feed XML do catálogo.", {
            status: 500,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
      },
    },
  },
});

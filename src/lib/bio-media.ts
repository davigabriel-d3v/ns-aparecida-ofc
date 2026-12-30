const ALLOWED_GOOGLE_MAPS_HOSTS = new Set([
  "www.google.com",
  "maps.google.com",
  "google.com",
  "www.google.com.br",
  "maps.google.com.br",
]);

const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function extractSafeGoogleMapsEmbedUrl(rawInput: unknown): string | null {
  if (typeof rawInput !== "string") return null;
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  if (/<iframe/i.test(trimmed)) {
    const srcMatch = trimmed.match(/<iframe\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const extracted = srcMatch?.[1] ?? srcMatch?.[2] ?? "";
    if (!extracted) return null;
    candidate = extracted.replace(/&amp;/gi, "&").trim();
  }

  if (candidate.length > 1500) return null;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    if (!ALLOWED_GOOGLE_MAPS_HOSTS.has(parsed.hostname.toLowerCase())) return null;

    const path = parsed.pathname;
    const isEmbedPath =
      path.startsWith("/maps/embed") ||
      path.startsWith("/maps/d/embed") ||
      (path.startsWith("/maps") && parsed.searchParams.get("output") === "embed");

    if (!isEmbedPath) return null;

    const serialized = parsed.toString();
    return serialized.length <= 1500 ? serialized : null;
  } catch {
    return null;
  }
}

export function sanitizeCardImageSrc(rawInput: unknown): string | null {
  if (typeof rawInput !== "string") return null;
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 150000) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  if (SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    const serialized = parsed.toString();
    return serialized.length <= 150000 ? serialized : null;
  } catch {
    return null;
  }
}

export function sanitizeIconImageSrc(rawInput: unknown): string | null {
  if (typeof rawInput !== "string") return null;
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 80000) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  if (SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    const serialized = parsed.toString();
    return serialized.length <= 80000 ? serialized : null;
  } catch {
    return null;
  }
}

export function compressIconFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Selecione uma imagem válida (PNG, JPG ou WebP)."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("O ícone é muito grande (máximo 10 MB)."));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const sizePresets = [128, 96, 64];
        for (const maxSize of sizePresets) {
          const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
          const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
          const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

          const canvas = document.createElement("canvas");
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Não foi possível processar a imagem neste navegador."));
            return;
          }

          ctx.clearRect(0, 0, targetWidth, targetHeight);
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

          const pngUrl = canvas.toDataURL("image/png");
          if (pngUrl.length <= 65000 && SAFE_DATA_IMAGE_RE.test(pngUrl)) {
            resolve(pngUrl);
            return;
          }

          const webpUrl = canvas.toDataURL("image/webp", 0.85);
          if (webpUrl.length <= 65000 && SAFE_DATA_IMAGE_RE.test(webpUrl)) {
            resolve(webpUrl);
            return;
          }

          const jpgUrl = canvas.toDataURL("image/jpeg", 0.8);
          if (jpgUrl.length <= 65000 && SAFE_DATA_IMAGE_RE.test(jpgUrl)) {
            resolve(jpgUrl);
            return;
          }
        }

        reject(new Error("Não foi possível compactar o ícone para caber no botão."));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Falha ao carregar o arquivo do ícone."));
    };

    img.src = objectUrl;
  });
}

export function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Selecione um arquivo de imagem válido (JPG, PNG ou WebP)."));
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      reject(new Error("A imagem é muito grande (máximo 12 MB)."));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const widthPresets = [760, 560, 420];
        const qualityPresets = [0.82, 0.7, 0.55, 0.42];

        for (const maxWidth of widthPresets) {
          const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
          const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
          const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

          const canvas = document.createElement("canvas");
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Não foi possível processar a imagem neste navegador."));
            return;
          }

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, targetWidth, targetHeight);
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

          for (const quality of qualityPresets) {
            const dataUrl = canvas.toDataURL("image/jpeg", quality);
            if (dataUrl.length <= 125000 && SAFE_DATA_IMAGE_RE.test(dataUrl)) {
              resolve(dataUrl);
              return;
            }
          }
        }

        reject(new Error("Não foi possível compactar a imagem para caber no card."));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Falha ao carregar a imagem selecionada."));
    };

    img.src = objectUrl;
  });
}

export function compressBannerFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Selecione um arquivo de imagem válido (JPG, PNG ou WebP)."));
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      reject(new Error("A imagem é muito grande (máximo 15 MB)."));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const widthPresets = [1440, 1200, 960, 720, 540];
        const qualityPresets = [0.82, 0.72, 0.6, 0.45];

        for (const maxWidth of widthPresets) {
          const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
          const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
          const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

          const canvas = document.createElement("canvas");
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Não foi possível processar a imagem neste navegador."));
            return;
          }

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, targetWidth, targetHeight);
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

          for (const quality of qualityPresets) {
            const dataUrl = canvas.toDataURL("image/jpeg", quality);
            if (dataUrl.length <= 145000 && SAFE_DATA_IMAGE_RE.test(dataUrl)) {
              resolve(dataUrl);
              return;
            }
          }
        }

        reject(new Error("Não foi possível compactar a imagem para o tamanho máximo permitido."));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Falha ao carregar a imagem selecionada."));
    };

    img.src = objectUrl;
  });
}

import React from "react";
import { Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

interface LiaMessageContentProps {
  text: string;
  onNavigate?: () => void;
  variant?: "default" | "user";
}

function isSafeInternalPath(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//") && !href.includes("\\");
}

function isSafeExternalUrl(href: string): boolean {
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function splitInternalHref(href: string): { pathname: string; search: Record<string, string> } {
  const [rawPath, rawQuery = ""] = href.split("?");
  const params = new URLSearchParams(rawQuery);
  const search: Record<string, string> = {};
  params.forEach((value, key) => {
    search[key] = value;
  });
  return { pathname: rawPath || "/", search };
}

function renderInline(
  line: string,
  keyPrefix: string,
  onNavigate?: () => void,
  variant: "default" | "user" = "default",
): React.ReactNode[] {
  const tokenRegex = /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|(https?:\/\/[^\s<>)"]+))/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  const linkClass =
    variant === "user"
      ? "underline underline-offset-2 font-semibold text-white hover:opacity-90"
      : "inline-flex items-center gap-0.5 font-semibold text-orange-600 underline underline-offset-2 decoration-orange-400/70 hover:text-orange-700 hover:decoration-orange-600 transition-colors";

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }

    const [, , mdLabel, mdUrl, boldText, bareUrl] = match;
    const tokenKey = `${keyPrefix}-${match.index}`;

    if (mdLabel && mdUrl) {
      const cleanedUrl = mdUrl.trim();
      if (isSafeInternalPath(cleanedUrl)) {
        const { pathname, search } = splitInternalHref(cleanedUrl);
        parts.push(
          <Link
            key={tokenKey}
            to={pathname as "/"}
            search={Object.keys(search).length > 0 ? (search as never) : undefined}
            onClick={onNavigate}
            className={linkClass}
          >
            {mdLabel}
          </Link>,
        );
      } else if (isSafeExternalUrl(cleanedUrl)) {
        parts.push(
          <a
            key={tokenKey}
            href={cleanedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            {mdLabel}
            <ExternalLink className="h-3 w-3 shrink-0 inline" />
          </a>,
        );
      } else {
        parts.push(mdLabel);
      }
    } else if (boldText) {
      parts.push(
        <strong key={tokenKey} className="font-bold">
          {boldText}
        </strong>,
      );
    } else if (bareUrl && isSafeExternalUrl(bareUrl)) {
      parts.push(
        <a
          key={tokenKey}
          href={bareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {bareUrl}
          <ExternalLink className="h-3 w-3 shrink-0 inline" />
        </a>,
      );
    } else {
      parts.push(match[0]);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts;
}

export function LiaMessageContent({
  text,
  onNavigate,
  variant = "default",
}: LiaMessageContentProps) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key} className="my-1.5 list-disc space-y-1 pl-4">
        {listItems.map((item, idx) => (
          <li key={`${key}-${idx}`} className="leading-relaxed">
            {renderInline(item, `${key}-${idx}`, onNavigate, variant)}
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1] ?? "");
      return;
    }

    flushList(`list-${index}`);

    if (!trimmed) {
      blocks.push(<div key={`gap-${index}`} className="h-1.5" />);
      return;
    }

    blocks.push(
      <p key={`p-${index}`} className="leading-relaxed break-words">
        {renderInline(trimmed, `p-${index}`, onNavigate, variant)}
      </p>,
    );
  });

  flushList("list-end");

  return <div className="space-y-1">{blocks}</div>;
}

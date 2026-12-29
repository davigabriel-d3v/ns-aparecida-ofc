import type { BioButtonStyle } from "@/lib/store";

export interface BioButtonVisualClasses {
  container: string;
  iconBox: string;
  arrow: string;
}

export function resolveBioButtonStyle(
  linkStyle: BioButtonStyle | undefined,
  defaultStyle: BioButtonStyle | undefined,
): BioButtonStyle {
  return linkStyle ?? defaultStyle ?? "card";
}

export function getBioButtonVisualClasses(
  style: BioButtonStyle | undefined,
  highlight?: boolean,
): BioButtonVisualClasses {
  const activeStyle: BioButtonStyle = style ?? "card";

  switch (activeStyle) {
    case "pill":
      return {
        container: highlight
          ? "rounded-full bg-primary text-primary-foreground border-2 border-primary hover:bg-primary/90 hover:-translate-y-0.5 shadow-lg shadow-primary/25 px-5"
          : "rounded-full bg-white border-2 border-slate-200 hover:border-primary hover:bg-primary/5 text-slate-900 hover:-translate-y-0.5 shadow-xs px-5",
        iconBox: highlight
          ? "rounded-full bg-white/25 text-white"
          : "rounded-full bg-primary/10 text-primary group-hover:bg-primary/15",
        arrow: highlight
          ? "text-white/95"
          : "text-slate-400 group-hover:text-primary",
      };

    case "outline":
      return {
        container: highlight
          ? "rounded-xl bg-primary/5 text-primary border-2 border-primary hover:bg-primary/10 hover:-translate-y-0.5"
          : "rounded-xl bg-transparent border-2 border-slate-900 hover:bg-slate-900 hover:text-white text-slate-900 hover:-translate-y-0.5",
        iconBox: highlight
          ? "rounded-lg bg-primary text-white"
          : "rounded-lg border border-slate-900/25 bg-transparent text-slate-900 group-hover:border-white/30 group-hover:text-white",
        arrow: highlight
          ? "text-primary"
          : "text-slate-900 group-hover:text-white",
      };

    case "soft":
      return {
        container: highlight
          ? "rounded-2xl bg-secondary text-secondary-foreground border border-secondary hover:bg-secondary/90 hover:-translate-y-0.5 shadow-md"
          : "rounded-2xl bg-[#EAEFF6] border border-[#D7E0EC] hover:bg-[#DFE6F0] text-slate-900 hover:-translate-y-0.5",
        iconBox: highlight
          ? "rounded-xl bg-white/15 text-white"
          : "rounded-xl bg-white text-primary shadow-xs",
        arrow: highlight
          ? "text-white/85"
          : "text-slate-500 group-hover:text-primary",
      };

    case "hard":
      return {
        container: highlight
          ? "rounded-lg bg-primary text-primary-foreground border-2 border-slate-900 shadow-[5px_5px_0px_0px_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0px_0px_#0f172a]"
          : "rounded-lg bg-white text-slate-900 border-2 border-slate-900 shadow-[5px_5px_0px_0px_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0px_0px_#0f172a]",
        iconBox: highlight
          ? "rounded-md bg-slate-900/20 border border-slate-900/40 text-white"
          : "rounded-md bg-slate-100 border border-slate-900 text-slate-900",
        arrow: highlight ? "text-white" : "text-slate-900",
      };

    case "feature":
      return {
        container: highlight
          ? "rounded-2xl bg-gradient-to-br from-primary to-primary/90 text-primary-foreground border border-primary shadow-lg shadow-primary/20 hover:-translate-y-0.5"
          : "rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-sm hover:shadow-md hover:border-primary/50 hover:-translate-y-0.5",
        iconBox: highlight
          ? "rounded-xl bg-white/20 text-white"
          : "rounded-xl bg-primary/10 text-primary group-hover:bg-primary/15",
        arrow: highlight
          ? "text-white"
          : "text-primary",
      };

    case "card":
    default:
      return {
        container: highlight
          ? "rounded-xl bg-primary text-primary-foreground border border-primary hover:bg-primary/90 hover:-translate-y-0.5 shadow-md shadow-primary/20"
          : "rounded-xl bg-white border border-slate-200 hover:border-primary/50 hover:bg-slate-50 text-slate-900 hover:-translate-y-0.5 shadow-sm",
        iconBox: highlight
          ? "rounded-lg bg-white/20 text-white"
          : "rounded-lg bg-slate-100 text-primary group-hover:bg-primary/10",
        arrow: highlight
          ? "text-white/90"
          : "text-slate-400 group-hover:text-primary",
      };
  }
}

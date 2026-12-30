import { Link } from "@tanstack/react-router";
import { Palette, Camera, ArrowRight, ExternalLink, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import simulatorScreenshot from "@/assets/color-simulator-screenshot.png";

export function ColorSimulatorSection() {
  return (
    <section
      id="simulador-cores"
      className="py-11 sm:py-20 bg-slate-900 text-white relative overflow-hidden"
    >
      {/* Background gradient accent */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 opacity-90"></div>
      <div className="absolute w-[240px] sm:w-[400px] h-[240px] sm:h-[400px] bg-primary/10 rounded-full blur-3xl -top-20 sm:-top-32 -right-20 sm:-right-32 pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Text Side */}
          <div className="space-y-4 sm:space-y-6">
            <Badge className="bg-primary/20 text-primary border-primary/30 px-2.5 py-0.5 sm:px-3 sm:py-1 font-bold gap-1.5 text-[11px] sm:text-xs">
              <Palette className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" /> Novidade Exclusiva
            </Badge>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Simulador de Cores <span className="text-primary">ao Vivo na Câmera</span>
            </h2>

            <p className="text-slate-300 text-xs sm:text-base lg:text-lg leading-relaxed max-w-lg">
              Não fique na dúvida na hora de escolher a tinta! Acesse nossa ferramenta especial que
              usa a câmera do seu celular ou computador para aplicar cores em tempo real nas paredes
              da sua casa ou obra.
            </p>

            <ul className="space-y-2 sm:space-y-3">
              <li className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                Aplicação instantânea de mais de 50 cores de tinta
              </li>
              <li className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                Funciona direto pelo navegador, sem instalar aplicativo
              </li>
              <li className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-200">
                <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                Compartilhe as prévias com sua família e equipe técnica
              </li>
            </ul>

            <div className="flex flex-wrap gap-2.5 sm:gap-4 pt-1 sm:pt-2">
              <Button
                asChild
                size="lg"
                className="h-10 sm:h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full gap-2 px-5 sm:px-7 shadow-lg text-xs sm:text-base transition-transform hover:scale-[1.02]"
              >
                <a
                  href="https://ns-aparecida-live.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Camera className="h-4 w-4 sm:h-5 sm:w-5" />
                  Abrir Simulador de Cores
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                </a>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-10 sm:h-11 border-slate-700 text-slate-300 hover:bg-slate-800 rounded-full gap-2 px-4 sm:px-6 text-xs sm:text-base"
              >
                <Link to="/produtos">
                  Ver Tintas no Catálogo
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Interactive Device Mockup */}
          <div className="flex justify-center mt-2 lg:mt-0">
            <div className="relative w-[210px] h-[420px] sm:w-[290px] sm:h-[580px] bg-slate-800 border-[5px] sm:border-8 border-slate-700 rounded-[2rem] sm:rounded-[3rem] shadow-2xl overflow-hidden group hover:shadow-primary/20 transition-all duration-500">
              {/* Phone Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 sm:w-28 h-4 sm:h-6 bg-slate-700 rounded-b-2xl z-20 flex items-center justify-center">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-slate-900 mr-1.5 sm:mr-2" />
                <div className="w-6 sm:w-8 h-1 rounded-full bg-slate-600" />
              </div>

              {/* Screen content - Screenshot of the color simulator app */}
              <div className="w-full h-full bg-[#fdf8f4] relative pt-4 sm:pt-6 flex flex-col overflow-hidden">
                <img
                  src={simulatorScreenshot}
                  alt="Print da tela do Simulador de Cores NS Aparecida"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

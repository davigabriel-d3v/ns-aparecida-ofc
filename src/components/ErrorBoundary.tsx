import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || "Erro inesperado na aplicação.",
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error("ErrorBoundary caught:", error, info);
  }

  override render() {
    if (this.state.hasError) {
      let displayMessage = "Ocorreu um erro ao carregar esta seção. Tente recarregar a página.";
      try {
        const parsed = JSON.parse(this.state.errorMessage) as { error?: string };
        if (parsed && typeof parsed.error === "string") {
          displayMessage = parsed.error;
        }
      } catch {
        if (this.state.errorMessage) {
          displayMessage = this.state.errorMessage;
        }
      }

      return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center space-y-4 shadow-lg">
            <div className="h-12 w-12 rounded-full bg-destructive/15 text-destructive flex items-center justify-center mx-auto">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold">Algo deu errado</h2>
            <p className="text-sm text-muted-foreground break-words">{displayMessage}</p>
            <Button
              onClick={() => {
                this.setState({ hasError: false, errorMessage: "" });
                window.location.reload();
              }}
              className="rounded-full gap-2"
            >
              <RefreshCw className="h-4 w-4" /> Recarregar Página
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

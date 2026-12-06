import { Logo } from "./Logo";

export function LoadingScreen({ label = "Loading" }: { label?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-background text-foreground">
      <div className="relative">
        <Logo className="w-11 h-11" tone="brand" />
        <span className="absolute -inset-3 rounded-2xl bg-primary/10 animate-pulse" />
      </div>
      <div className="flex items-center gap-2.5">
        <span className="w-4 h-4 border-2 border-primary/25 border-t-primary rounded-full animate-spin" />
        <span className="text-sm text-muted-foreground font-medium">{label}...</span>
      </div>
    </div>
  );
}

import { cn } from "@/utils";

interface BackgroundLayerProps {
  readonly className?: string;
}

export function BackgroundLayer({ className }: BackgroundLayerProps): JSX.Element {
  return (
    <div className={cn("fixed inset-0 overflow-hidden pointer-events-none", className)} aria-hidden="true">
      <div className="parallax-layer top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-stadium-blue/5 blur-[120px]" />
      <div className="parallax-layer top-[30%] right-[-15%] h-[500px] w-[500px] rounded-full bg-stadium-purple/5 blur-[120px]" />
      <div className="parallax-layer bottom-[-10%] left-[20%] h-[400px] w-[400px] rounded-full bg-stadium-cyan/5 blur-[120px]" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(59,130,246,0.08),transparent)]" />
      <div className="absolute inset-0 opacity-[0.015]" style={{
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      }} />
    </div>
  );
}

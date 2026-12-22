import type { IconName } from "@/lib/icons";
import { Icon } from "./icon";

const NODES: { id: string; label: string; icon: IconName; x: number; y: number }[] = [
  { id: "sun", label: "Sun", icon: "sun", x: 15, y: 19 },
  { id: "panels", label: "Array", icon: "panel", x: 50, y: 19 },
  { id: "home", label: "Home", icon: "home", x: 50, y: 65 },
  { id: "battery", label: "Battery", icon: "battery", x: 15, y: 77 },
  { id: "grid", label: "Grid", icon: "grid", x: 85, y: 77 },
];

const PATHS = ["M60 50 H200", "M200 50 V170", "M200 170 C150 170 110 200 60 200", "M200 170 C250 170 290 200 340 200"];

export function EnergyFlow({ className = "" }: { className?: string }) {
  return (
    <figure className={`energy-flow relative aspect-[400/260] w-full ${className}`} aria-label="Energy flows from the sun to the array, into the home, then to a battery or the grid">
      <svg viewBox="0 0 400 260" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="flow-gradient" gradientUnits="userSpaceOnUse" x1="60" y1="50" x2="340" y2="200">
            <stop offset="0%" stopColor="#f0b429" />
            <stop offset="55%" stopColor="#4fa05a" />
            <stop offset="100%" stopColor="#448172" />
          </linearGradient>
        </defs>
        {PATHS.map((d) => (
          <path key={`base-${d}`} d={d} fill="none" stroke="rgba(246,244,238,0.14)" strokeWidth="6" strokeLinecap="round" />
        ))}
        {PATHS.map((d, index) => (
          <path key={d} d={d} fill="none" stroke="url(#flow-gradient)" strokeWidth="3" strokeLinecap="round" className={`flow-line flow-delay-${index}`} />
        ))}
      </svg>
      {NODES.map((node) => (
        <div
          key={node.id}
          className={`flow-node flow-node-${node.id} absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1`}
        >
          <span className="relative grid size-12 place-items-center rounded-2xl border border-white/15 bg-ink/80 text-amber shadow-lg shadow-black/30 backdrop-blur">
            <Icon name={node.icon} className="size-6" />
            {node.id === "battery" ? <span className="battery-fill absolute bottom-1.5 left-2 right-2 h-1 origin-left rounded-full bg-leaf" /> : null}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-paper/80">{node.label}</span>
        </div>
      ))}
    </figure>
  );
}

export function FlowDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 12" preserveAspectRatio="none" className={`h-3 w-full ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="divider-gradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="0">
          <stop offset="0%" stopColor="#448172" />
          <stop offset="60%" stopColor="#4fa05a" />
          <stop offset="100%" stopColor="#f0b429" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 6 H600" stroke="url(#divider-gradient)" strokeWidth="2" className="flow-line" />
      <circle cx="6" cy="6" r="4" fill="#4fa05a" />
    </svg>
  );
}

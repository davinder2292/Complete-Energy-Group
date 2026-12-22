"use client";

import Link from "next/link";
import { useRef } from "react";

type TiltCardProps = { href: string; className?: string; children: React.ReactNode };

export function TiltCard({ href, className = "", children }: TiltCardProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const frame = useRef(0);

  function onMove(event: React.PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse") return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      node.style.setProperty("--rx", `${(0.5 - y) * 7}deg`);
      node.style.setProperty("--ry", `${(x - 0.5) * 9}deg`);
      node.style.setProperty("--mx", `${x * 100}%`);
      node.style.setProperty("--my", `${y * 100}%`);
    });
  }

  function onLeave() {
    const node = ref.current;
    if (!node) return;
    cancelAnimationFrame(frame.current);
    node.style.setProperty("--rx", "0deg");
    node.style.setProperty("--ry", "0deg");
  }

  return (
    <Link ref={ref} href={href} className={`tilt group ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </Link>
  );
}

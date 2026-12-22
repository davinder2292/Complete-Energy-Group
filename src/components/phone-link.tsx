"use client";

export function PhoneLink({ display, e164, className }: { display: string; e164: string; className?: string }) {
  return (
    <a
      href={`tel:${e164}`}
      className={className}
      onClick={() => {
        const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
        gtag?.("event", "phone_click");
      }}
    >
      {display}
    </a>
  );
}

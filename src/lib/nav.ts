import type { IconName } from "./icons";

export const primaryNav: readonly { href: string; label: string; icon: IconName }[] = [
  { href: "/solar/", label: "Solar", icon: "sun" },
  { href: "/batteries/", label: "Batteries", icon: "battery" },
  { href: "/solar-panels/", label: "Panels", icon: "panel" },
  { href: "/inverters/", label: "Inverters", icon: "inverter" },
  { href: "/ev-charging/", label: "EV charging", icon: "plug" },
  { href: "/business-energy/", label: "Business", icon: "building" },
  { href: "/rebates-and-savings/", label: "Rebates", icon: "savings" },
  { href: "/guides/", label: "Guides", icon: "book" },
];

export const footerNav = [
  { href: "/about/", label: "About" },
  { href: "/accreditations/", label: "Accreditations" },
  { href: "/projects/", label: "Projects" },
  { href: "/reviews/", label: "Reviews" },
  { href: "/locations/", label: "Locations" },
  { href: "/tools/", label: "Calculators" },
  { href: "/contact/", label: "Contact" },
  { href: "/get-a-quote/", label: "Request a design" },
  { href: "/privacy/", label: "Privacy" },
  { href: "/terms/", label: "Terms" },
] as const;

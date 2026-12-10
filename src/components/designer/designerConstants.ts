import type { CSSProperties } from "react";
import {
  MapPin,
  Phone,
  House,
  MessageCircle,
  Mail,
  Globe,
  CalendarDays,
  ShieldAlert,
  UserRound,
  Building2,
} from "lucide-react";

// Shared palettes, icon artwork, and typography choices for the designer UI.
export const QUICK_SWATCHES = [
  "#0F172A",
  "#FFFFFF",
  "#4338CA",
  "#7C3AED",
  "#0D9488",
  "#059669",
  "#DC2626",
  "#D97706",
  "#2563EB",
  "#EC4899",
  "#E2E8F0",
  "#FEF3C7",
  "#000000",
  "#64748B",
  "#B91C1C",
  "#F97316",
  "#F59E0B",
  "#84CC16",
  "#22C55E",
  "#14B8A6",
  "#06B6D4",
  "#0EA5E9",
  "#3B82F6",
  "#6366F1",
  "#A855F7",
  "#D946EF",
  "#F43F5E",
  "#FCA5A5",
  "#FDBA74",
  "#FDE047",
  "#BEF264",
  "#86EFAC",
  "#5EEAD4",
  "#7DD3FC",
  "#93C5FD",
  "#A5B4FC",
  "#C4B5FD",
  "#F0ABFC",
  "#FDA4AF",
];

export const MULTICOLOR_SWATCH_STYLE: CSSProperties = {
  background:
    "conic-gradient(#ef4444, #f59e0b, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444)",
};

export const CARD_INFO_ICONS = [
  {
    label: "Location",
    icon: MapPin,
    paths:
      '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  },
  {
    label: "Phone",
    icon: Phone,
    paths:
      '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.7L7.1 10.3a16 16 0 0 0 6 6l1.9-1.9a2 2 0 0 1 1.7-.6l3 .5a2 2 0 0 1 1.7 2Z"/>',
  },
  {
    label: "Address",
    icon: House,
    paths:
      '<path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M9 21v-7h6v7"/>',
  },
  {
    label: "WhatsApp",
    icon: MessageCircle,
    paths:
      '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8.5 8.5c.7 3 2 4.3 5 5l1-1 2 1c-.2 1.2-1 2-2.2 2-3.5-.5-6.3-3.3-6.8-6.8 0-1.2.8-2 2-2.2l1 2-1 1Z"/>',
  },
  {
    label: "Email",
    icon: Mail,
    paths:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  },
  {
    label: "Website",
    icon: Globe,
    paths:
      '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20"/><path d="M12 2a15 15 0 0 0 0 20"/>',
  },
  {
    label: "Date of Birth",
    icon: CalendarDays,
    paths:
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  },
  {
    label: "Emergency",
    icon: ShieldAlert,
    paths:
      '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  },
  {
    label: "Person",
    icon: UserRound,
    paths:
      '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
  },
  {
    label: "School",
    icon: Building2,
    paths:
      '<path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01"/>',
  },
] as const;

export const FONT_FAMILIES = [
  { label: "Inter (Modern)", value: "Inter, Arial, sans-serif" },
  { label: "Georgia (Classic)", value: "Georgia, serif" },
  { label: "Verdana (Clean)", value: "Verdana, sans-serif" },
  { label: "Courier (Mono)", value: "Courier New, monospace" },
  { label: "Trebuchet (Bold)", value: "Trebuchet MS, sans-serif" },
];

export const CARD_THEMES = [
  {
    name: "Royal Indigo",
    bg: "#FFFFFF",
    from: "#FFFFFF",
    to: "#EEF2FF",
    accent: "#4338CA",
    grad: true,
  },
  {
    name: "Emerald Campus",
    bg: "#FFFFFF",
    from: "#ECFDF5",
    to: "#FFFFFF",
    accent: "#059669",
    grad: true,
  },
  {
    name: "Crimson Classic",
    bg: "#FFFFFF",
    from: "#FEF2F2",
    to: "#FFFFFF",
    accent: "#B91C1C",
    grad: true,
  },
  {
    name: "Golden Navy",
    bg: "#FFFFFF",
    from: "#FFFBEB",
    to: "#F8FAFC",
    accent: "#1E3A8A",
    grad: true,
  },
  {
    name: "Pure Minimal",
    bg: "#FFFFFF",
    from: "#FFFFFF",
    to: "#FFFFFF",
    accent: "#0F172A",
    grad: false,
  },
  {
    name: "Dark Executive",
    bg: "#0F172A",
    from: "#0F172A",
    to: "#1E293B",
    accent: "#6366F1",
    grad: true,
  },
  {
    name: "Ocean Teal",
    bg: "#F0FDFA",
    from: "#CCFBF1",
    to: "#F0FDFA",
    accent: "#0F766E",
    grad: true,
  },
  {
    name: "Violet Bloom",
    bg: "#FAF5FF",
    from: "#EDE9FE",
    to: "#FAF5FF",
    accent: "#7C3AED",
    grad: true,
  },
  {
    name: "Rose Quartz",
    bg: "#FFF1F2",
    from: "#FFE4E6",
    to: "#FFF1F2",
    accent: "#BE123C",
    grad: true,
  },
  {
    name: "Sunset Coral",
    bg: "#FFF7ED",
    from: "#FFEDD5",
    to: "#FFF7ED",
    accent: "#EA580C",
    grad: true,
  },
  {
    name: "Arctic Blue",
    bg: "#F0F9FF",
    from: "#E0F2FE",
    to: "#F0F9FF",
    accent: "#0369A1",
    grad: true,
  },
  {
    name: "Forest Sage",
    bg: "#F7FEE7",
    from: "#ECFCCB",
    to: "#F7FEE7",
    accent: "#4D7C0F",
    grad: true,
  },
  {
    name: "Midnight Gold",
    bg: "#1C1917",
    from: "#292524",
    to: "#44403C",
    accent: "#FBBF24",
    grad: true,
  },
  {
    name: "Aqua Mint",
    bg: "#ECFEFF",
    from: "#CFFAFE",
    to: "#ECFEFF",
    accent: "#0891B2",
    grad: true,
  },
  {
    name: "Charcoal Ruby",
    bg: "#18181B",
    from: "#27272A",
    to: "#3F3F46",
    accent: "#F43F5E",
    grad: true,
  },
];


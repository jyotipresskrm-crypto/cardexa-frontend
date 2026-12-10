import type { DesignerElement } from "@/types";

// Keep color parsing and element color selection consistent across the designer.
export const normalizeHexColor = (value: string) => {
  const hex = value.trim().toUpperCase();
  if (/^#[0-9A-F]{3}$/.test(hex)) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return /^#[0-9A-F]{6}$/.test(hex) ? hex : null;
};

export const parseColorValue = (value: string) => {
  const hex = normalizeHexColor(value);
  if (hex) return { hex, opacity: 1 };

  const rgba = value.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(0|1|0?\.\d+))?\s*\)$/i,
  );
  if (!rgba) return { hex: "#000000", opacity: 1 };

  const channels = rgba.slice(1, 4).map((channel) =>
    Math.min(255, Number(channel)),
  );
  const colorHex = `#${channels
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase();
  return {
    hex: colorHex,
    opacity: Math.min(1, Number(rgba[4] ?? 1)),
  };
};

export const isInfoIcon = (element: DesignerElement) =>
  element.type === "svg" && element.label.includes(" Icon");

export const getElementColorValue = (element: DesignerElement) =>
  element.type === "text"
    ? element.color || "#000000"
    : element.type === "line"
      ? element.stroke || "#000000"
      : isInfoIcon(element)
        ? element.color || "#1E3A8A"
        : element.fill || "#FFFFFF";


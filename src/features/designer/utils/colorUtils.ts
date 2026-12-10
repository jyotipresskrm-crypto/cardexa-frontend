export function normalizeHex(value: string): string | null {
  const hex = value.trim().toUpperCase();
  if (/^#[0-9A-F]{3}$/.test(hex)) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return /^#[0-9A-F]{6}$/.test(hex) ? hex : null;
}

export function parseCssColor(value: string): { hex: string; opacity: number } {
  const hex = normalizeHex(value);
  if (hex) return { hex, opacity: 1 };

  const rgba = value.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(0|1|0?\.\d+))?\s*\)$/i
  );
  if (!rgba) return { hex: '#000000', opacity: 1 };

  const channels = rgba.slice(1, 4).map((channel) => Math.min(255, Number(channel)));
  const colorHex = `#${channels
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();

  return {
    hex: colorHex,
    opacity: Math.min(1, Number(rgba[4] ?? 1)),
  };
}

export function formatColorWithOpacity(hexValue: string, opacity: number): string | null {
  const hex = normalizeHex(hexValue);
  if (!hex) return null;
  if (opacity >= 1) return hex;

  const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  return `rgba(${channels.join(', ')}, ${opacity})`;
}

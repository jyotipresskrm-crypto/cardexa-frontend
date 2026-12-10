import DOMPurify from 'dompurify';

export function sanitizeSvgContent(rawSvg: string): string {
  return DOMPurify.sanitize(rawSvg, {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ['script', 'foreignObject', 'iframe', 'object', 'embed'],
    FORBID_ATTR: ['onload', 'onerror', 'onclick', 'onmouseover', 'onfocus'],
  });
}

export function svgToSafeDataUrl(rawSvg: string): string {
  const cleanSvg = sanitizeSvgContent(rawSvg);
  const bytes = new TextEncoder().encode(cleanSvg);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:image/svg+xml;base64,${btoa(binary)}`;
}

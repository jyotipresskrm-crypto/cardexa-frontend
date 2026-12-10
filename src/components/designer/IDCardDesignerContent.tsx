"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Sketch from "@uiw/react-color-sketch";
import Wheel from "@uiw/react-color-wheel";
import { motion } from "framer-motion";
import {
  Type,
  Square,
  Circle,
  Triangle,
  Star,
  Minus,
  Image as ImageIcon,
  QrCode,
  Barcode,
  Trash2,
  Copy,
  ClipboardPaste,
  Scissors,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Save,
  Download,
  Grid,
  Ruler,
  ScanLine,
  Crosshair,
  Magnet,
  FlipHorizontal,
  ArrowUp,
  ArrowDown,
  ZoomIn,
  ZoomOut,
  Upload,
  Sparkles,
  Layers,
  Shapes,
  Database,
  Maximize2,
  Minimize2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  Undo2,
  Redo2,
  Palette,
  Bold,
  Italic,
  Plus,
  MousePointerClick,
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
import {
  CardOrientation,
  DesignerElement,
  DesignerElementType,
  IDCardTemplate,
  WatermarkConfig,
} from "@/types";
import { CR80, DYNAMIC_FIELDS } from "@/constants";
import { useMockStore } from "@/services/api/mockStore";
import { useToast } from "@/components/ui/ToastProvider";
import {
  SVGCardRenderer,
  ResizeHandleType,
  buildCardDataFromStudent,
} from "@/components/cards/SVGCardRenderer";
import { Badge, Button, Card, inputClass } from "@/components/ui/Primitives";

const QUICK_SWATCHES = [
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

const MULTICOLOR_SWATCH_STYLE: React.CSSProperties = {
  background:
    "conic-gradient(#ef4444, #f59e0b, #22c55e, #06b6d4, #3b82f6, #a855f7, #ef4444)",
};

const normalizeHexColor = (value: string) => {
  const hex = value.trim().toUpperCase();
  if (/^#[0-9A-F]{3}$/.test(hex)) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return /^#[0-9A-F]{6}$/.test(hex) ? hex : null;
};

const parseColorValue = (value: string) => {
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

const isInfoIcon = (element: DesignerElement) =>
  element.type === "svg" && element.label.includes(" Icon");

const getElementColorValue = (element: DesignerElement) =>
  element.type === "text"
    ? element.color || "#000000"
    : element.type === "line"
      ? element.stroke || "#000000"
      : isInfoIcon(element)
        ? element.color || "#1E3A8A"
        : element.fill || "#FFFFFF";

const CARD_INFO_ICONS = [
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

const FONT_FAMILIES = [
  { label: "Inter (Modern)", value: "Inter, Arial, sans-serif" },
  { label: "Georgia (Classic)", value: "Georgia, serif" },
  { label: "Verdana (Clean)", value: "Verdana, sans-serif" },
  { label: "Courier (Mono)", value: "Courier New, monospace" },
  { label: "Trebuchet (Bold)", value: "Trebuchet MS, sans-serif" },
];

const CARD_THEMES = [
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

type LeftToolTab =
  | "add"
  | "fields"
  | "themes"
  | "upload"
  | "watermark"
  | "layers";

type PointerAction =
  | {
      mode: "drag";
      elementId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
    }
  | {
      mode: "resize";
      elementId: string;
      handle: Exclude<ResizeHandleType, "rotate">;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
      origFontSize: number;
      elType: DesignerElementType;
    }
  | {
      mode: "rotate";
      elementId: string;
      centerX: number;
      centerY: number;
    };

export function IDCardDesignerContent({
  initialTemplateId,
  lockedSchoolId,
}: {
  initialTemplateId?: string;
  lockedSchoolId?: string;
}) {
  const { templates, schools, students, saveTemplate } = useMockStore();
  const [pickerMode, setPickerMode] = useState<"square" | "wheel">("square");
  const [hexDraft, setHexDraft] = useState("");
  const [pickerDraftColor, setPickerDraftColor] = useState<string | null>(null);
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [showNewTemplateOptions, setShowNewTemplateOptions] = useState(false);
  const [copiedElement, setCopiedElement] = useState<DesignerElement | null>(
    null,
  );
  const [draggedLayerId, setDraggedLayerId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const pendingPickerColorRef = useRef<string | null>(null);
  const { toast } = useToast();

  const [selectedTemplateId, setSelectedTemplateId] = useState(
    initialTemplateId || templates[0]?.id || "tpl-1",
  );
  const baseTemplate =
    templates.find((t) => t.id === selectedTemplateId) || templates[0];

  const [draft, setDraft] = useState<IDCardTemplate>(() =>
    structuredClone(baseTemplate),
  );
  const [history, setHistory] = useState<IDCardTemplate[]>([]);
  const [future, setFuture] = useState<IDCardTemplate[]>([]);

  const [side, setSide] = useState<"front" | "back">("front");
  const [selectedElId, setSelectedElId] = useState<string | null>(
    baseTemplate.front.elements[0]?.id || null,
  );
  useEffect(() => {
    setHexDraft("");
    setPickerDraftColor(null);
    pendingPickerColorRef.current = null;
  }, [selectedElId, side]);
  const [leftTab, setLeftTab] = useState<LeftToolTab>("add");
  const [showGrid, setShowGrid] = useState(true);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [showRuler, setShowRuler] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [showAlignmentGuides, setShowAlignmentGuides] = useState(true);
  const [snapToObjects, setSnapToObjects] = useState(true);
  const [snapGuides, setSnapGuides] = useState<{
    x?: number | null;
    y?: number | null;
  }>({});
  const [showRawPlaceholders, setShowRawPlaceholders] = useState(false);
  const [zoom, setZoom] = useState(145);
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [previewSchoolId, setPreviewSchoolId] = useState(
    lockedSchoolId || schools[0]?.id || "",
  );

  const [rulerLayout, setRulerLayout] = useState({
    width: 0,
    height: 0,
    cardWidth: 0,
    cardHeight: 0,
  });
  const canvasStageRef = useRef<HTMLDivElement | null>(null);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);
  const textInputRef = useRef<HTMLTextAreaElement | null>(null);
  const svgFileInputRef = useRef<HTMLInputElement | null>(null);
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const wmFileInputRef = useRef<HTMLInputElement | null>(null);
  const pointerActionRef = useRef<PointerAction | null>(null);

  const previewSchool =
    schools.find((s) => s.id === previewSchoolId) || schools[0];
  const previewStudent =
    students.find((s) => s.schoolId === previewSchool?.id) || students[0];
  const previewData = buildCardDataFromStudent(previewStudent, previewSchool);

  const sideDesign = side === "front" ? draft.front : draft.back;
  const selectedEl =
    sideDesign.elements.find((e) => e.id === selectedElId) || null;
  const selectedColorParts = selectedEl
    ? parseColorValue(getElementColorValue(selectedEl))
    : null;
  const selectedColorOpacity =
    selectedEl && isInfoIcon(selectedEl)
      ? selectedEl.opacity ?? 1
      : selectedColorParts?.opacity ?? 1;
  useEffect(() => {
    if (editingTextId && selectedEl?.id === editingTextId) {
      textInputRef.current?.focus();
      textInputRef.current?.select();
    }
  }, [editingTextId, selectedEl?.id]);
  const cardW =
    draft.orientation === "vertical"
      ? CR80.VERTICAL_WIDTH_MM
      : CR80.HORIZONTAL_WIDTH_MM;
  const cardH =
    draft.orientation === "vertical"
      ? CR80.VERTICAL_HEIGHT_MM
      : CR80.HORIZONTAL_HEIGHT_MM;

  const watermark: WatermarkConfig = sideDesign.watermark || {
    enabled: false,
    opacity: 0.08,
    scale: 1,
    rotation: -18,
    tiled: false,
  };

  /** Push current draft onto Undo stack before mutating */
  const commitDraft = useCallback(
    (
      updater: (prev: IDCardTemplate) => IDCardTemplate,
      skipHistory = false,
    ) => {
      setDraft((prev) => {
        if (!skipHistory) {
          setHistory((h) => [...h.slice(-24), structuredClone(prev)]);
          setFuture([]);
        }
        return updater(prev);
      });
    },
    [],
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setDraft((curr) => {
        setFuture((f) => [structuredClone(curr), ...f.slice(0, 24)]);
        return previous;
      });
      return h.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setDraft((curr) => {
        setHistory((h) => [...h.slice(-24), structuredClone(curr)]);
        return next;
      });
      return f.slice(1);
    });
  }, []);

  const switchTemplate = (id: string) => {
    const found = templates.find((t) => t.id === id);
    if (!found) return;
    setSelectedTemplateId(id);
    setDraft(structuredClone(found));
    setHistory([]);
    setFuture([]);
    setSide("front");
    setSelectedElId(found.front.elements[0]?.id || null);
  };

  const updateSideDesign = useCallback(
    (
      updater: (prev: typeof sideDesign) => typeof sideDesign,
      skipHistory = false,
    ) => {
      commitDraft(
        (prev) => ({
          ...prev,
          [side]: updater(side === "front" ? prev.front : prev.back),
        }),
        skipHistory,
      );
    },
    [commitDraft, side],
  );

  const recordRecentColor = useCallback((value: string) => {
    const raw = value.trim().toUpperCase();
    let color: string | null = null;
    const hexMatch = raw.match(/^#([0-9A-F]{3}|[0-9A-F]{6})$/);
    if (hexMatch) {
      const digits = hexMatch[1];
      color =
        digits.length === 3
          ? `#${digits[0]}${digits[0]}${digits[1]}${digits[1]}${digits[2]}${digits[2]}`
          : `#${digits}`;
    } else {
      const rgb = raw.match(
        /^RGBA?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/,
      );
      if (rgb) {
        color = `#${rgb
          .slice(1, 4)
          .map((channel) =>
            Math.min(255, Number(channel)).toString(16).padStart(2, "0"),
          )
          .join("")}`.toUpperCase();
      }
    }

    if (!color) return;
    const nextColor = color;
    setRecentColors((recent) =>
      recent.includes(nextColor)
        ? recent
        : [...recent, nextColor].slice(-14),
    );
  }, []);

  const updateElement = useCallback(
    (id: string, patch: Partial<DesignerElement>, skipHistory = false) => {
      const color = [patch.color, patch.fill, patch.stroke].find(
        (value) => typeof value === "string",
      );
      if (typeof color === "string") recordRecentColor(color);
      updateSideDesign(
        (s) => ({
          ...s,
          elements: s.elements.map((el) =>
            el.id === id ? { ...el, ...patch } : el,
          ),
        }),
        skipHistory,
      );
    },
    [recordRecentColor, updateSideDesign],
  );

  const applySelectedColor = useCallback(
    (value: string, opacity = selectedColorOpacity) => {
      if (!selectedEl) return;
      const hex = normalizeHexColor(value);
      if (!hex) return;

      if (isInfoIcon(selectedEl)) {
        const imageUrl = selectedEl.imageUrl?.replace(
          /%23[0-9A-F]{6}/i,
          encodeURIComponent(hex),
        );
        updateElement(selectedEl.id, {
          color: hex,
          imageUrl,
          opacity,
        });
        setHexDraft("");
        return;
      }

      const channels = [1, 3, 5].map((index) =>
        parseInt(hex.slice(index, index + 2), 16),
      );
      const color =
        opacity >= 1
          ? hex
          : `rgba(${channels.join(", ")}, ${opacity})`;

      updateElement(
        selectedEl.id,
        selectedEl.type === "text"
          ? { color }
          : selectedEl.type === "line"
            ? { stroke: color }
            : { fill: color },
      );
      setHexDraft("");
    },
    [selectedColorOpacity, selectedEl, updateElement],
  );

  const commitPendingPickerColor = useCallback(() => {
    const color = pendingPickerColorRef.current;
    if (!color) return;
    pendingPickerColorRef.current = null;
    setPickerDraftColor(null);
    applySelectedColor(color);
  }, [applySelectedColor]);

  useEffect(() => {
    window.addEventListener("pointerup", commitPendingPickerColor);
    window.addEventListener("pointercancel", commitPendingPickerColor);
    window.addEventListener("mouseup", commitPendingPickerColor);
    window.addEventListener("touchend", commitPendingPickerColor);
    return () => {
      window.removeEventListener("pointerup", commitPendingPickerColor);
      window.removeEventListener("pointercancel", commitPendingPickerColor);
      window.removeEventListener("mouseup", commitPendingPickerColor);
      window.removeEventListener("touchend", commitPendingPickerColor);
    };
  }, [commitPendingPickerColor]);

  const updateWatermark = (patch: Partial<WatermarkConfig>) => {
    updateSideDesign((s) => ({
      ...s,
      watermark: {
        ...(s.watermark || {
          enabled: false,
          opacity: 0.08,
          scale: 1,
          rotation: -18,
          tiled: false,
        }),
        ...patch,
      },
    }));
  };

  const addElement = (
    type: DesignerElementType,
    customText?: string,
    labelOverride?: string,
    extra?: Partial<DesignerElement>,
  ) => {
    const id = `el-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const defaults: Record<DesignerElementType, Partial<DesignerElement>> = {
      text: {
        width: 44,
        height: 6,
        text: customText || "Double-click or edit text",
        fontSize: 3.4,
        fontWeight: "semibold",
        color: "#0F172A",
        align: "left",
      },
      rect: {
        width: 28,
        height: 14,
        fill: "#4338CA",
        borderRadius: 2,
        opacity: 1,
      },
      circle: { width: 16, height: 16, fill: "#7C3AED", opacity: 0.9 },
      triangle: { width: 18, height: 15, fill: "#6366F1", opacity: 0.95 },
      star: { width: 14, height: 14, fill: "#F59E0B", opacity: 1 },
      line: { width: 42, height: 1.4, stroke: "#4338CA", strokeWidth: 0.7 },
      photo: {
        width: 20,
        height: 24,
        borderRadius: 2,
        stroke: "#4338CA",
        strokeWidth: 0.5,
      },
      logo: { width: 12, height: 12 },
      svg: { width: 24, height: 24, opacity: 1 },
      image: { width: 24, height: 16, borderRadius: 1, opacity: 1 },
      qr: { width: 15, height: 15 },
      barcode: { width: 34, height: 9 },
    };

    const newEl: DesignerElement = {
      id,
      type,
      label: labelOverride || `${type.toUpperCase()} Layer`,
      x: Number(((cardW - (defaults[type].width || 20)) / 2).toFixed(1)),
      y: Number(((cardH - (defaults[type].height || 10)) / 2).toFixed(1)),
      width: 20,
      height: 10,
      rotation: 0,
      locked: false,
      visible: true,
      ...defaults[type],
      ...extra,
    };

    updateSideDesign((s) => ({ ...s, elements: [...s.elements, newEl] }));
    setSelectedElId(id);
  };

  const createElementCopy = useCallback(
    (element: DesignerElement, unlock = false): DesignerElement => ({
      ...structuredClone(element),
      id: `el-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      label: `${element.label} Copy`,
      locked: unlock ? false : element.locked,
      x: Math.min(cardW - 4, Number((element.x + 2.5).toFixed(1))),
      y: Math.min(cardH - 4, Number((element.y + 2.5).toFixed(1))),
    }),
    [cardH, cardW],
  );

  const duplicateSelected = useCallback(() => {
    if (!selectedEl) return;
    const copy = createElementCopy(selectedEl);
    updateSideDesign((s) => ({ ...s, elements: [...s.elements, copy] }));
    setSelectedElId(copy.id);
  }, [createElementCopy, selectedEl, updateSideDesign]);

  const copySelected = useCallback(() => {
    if (!selectedEl) return;
    setCopiedElement(structuredClone(selectedEl));
  }, [selectedEl]);

  const pasteCopied = useCallback(() => {
    if (!copiedElement) return;
    const copy = createElementCopy(copiedElement, true);
    updateSideDesign((s) => ({ ...s, elements: [...s.elements, copy] }));
    setSelectedElId(copy.id);
  }, [copiedElement, createElementCopy, updateSideDesign]);

  const deleteElementById = useCallback(
    (id: string) => {
      updateSideDesign((s) => ({
        ...s,
        elements: s.elements.filter((el) => el.id !== id),
      }));
      if (selectedElId === id) setSelectedElId(null);
    },
    [selectedElId, updateSideDesign],
  );

  const cutSelected = useCallback(() => {
    if (!selectedEl || selectedEl.locked) return;
    setCopiedElement(structuredClone(selectedEl));
    deleteElementById(selectedEl.id);
  }, [deleteElementById, selectedEl]);

  const moveLayer = (id: string, dir: "up" | "down") => {
    updateSideDesign((s) => {
      const idx = s.elements.findIndex((e) => e.id === id);
      if (idx === -1) return s;
      const target = dir === "up" ? idx + 1 : idx - 1;
      if (target < 0 || target >= s.elements.length) return s;
      const next = [...s.elements];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...s, elements: next };
    });
  };

  const reorderLayers = (draggedId: string, targetId: string) => {
    if (draggedId === targetId) return;
    updateSideDesign((s) => {
      const visualOrder = [...s.elements].reverse();
      const fromIndex = visualOrder.findIndex((el) => el.id === draggedId);
      const toIndex = visualOrder.findIndex((el) => el.id === targetId);
      if (fromIndex < 0 || toIndex < 0) return s;
      const [moved] = visualOrder.splice(fromIndex, 1);
      visualOrder.splice(toIndex, 0, moved);
      return { ...s, elements: visualOrder.reverse() };
    });
    setSelectedElId(draggedId);
  };

  const alignSelected = (
    pos: "left" | "centerX" | "right" | "top" | "centerY" | "bottom",
  ) => {
    if (!selectedEl || selectedEl.locked) return;
    const patch: Partial<DesignerElement> = {};
    if (pos === "left") patch.x = 2;
    if (pos === "centerX")
      patch.x = Number(((cardW - selectedEl.width) / 2).toFixed(1));
    if (pos === "right")
      patch.x = Number((cardW - selectedEl.width - 2).toFixed(1));
    if (pos === "top") patch.y = 2;
    if (pos === "centerY")
      patch.y = Number(((cardH - selectedEl.height) / 2).toFixed(1));
    if (pos === "bottom")
      patch.y = Number((cardH - selectedEl.height - 2).toFixed(1));
    updateElement(selectedEl.id, patch);
  };

  // Keyboard shortcuts: arrows nudge, Ctrl+C/V copy and paste, Ctrl+D duplicate.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c" && selectedEl) {
        e.preventDefault();
        copySelected();
        return;
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "x" &&
        selectedEl &&
        !selectedEl.locked
      ) {
        e.preventDefault();
        cutSelected();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v" && copiedElement) {
        e.preventDefault();
        pasteCopied();
        return;
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "d" &&
        selectedEl
      ) {
        e.preventDefault();
        duplicateSelected();
        return;
      }
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedEl &&
        !selectedEl.locked
      ) {
        e.preventDefault();
        deleteElementById(selectedEl.id);
        return;
      }
      if (!selectedEl || selectedEl.locked) return;

      const step = e.shiftKey ? 2 : 0.5;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        updateElement(selectedEl.id, {
          x: Number((selectedEl.x - step).toFixed(1)),
        });
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        updateElement(selectedEl.id, {
          x: Number((selectedEl.x + step).toFixed(1)),
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        updateElement(selectedEl.id, {
          y: Number((selectedEl.y - step).toFixed(1)),
        });
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        updateElement(selectedEl.id, {
          y: Number((selectedEl.y + step).toFixed(1)),
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selectedEl,
    handleUndo,
    handleRedo,
    copySelected,
    cutSelected,
    copiedElement,
    pasteCopied,
    duplicateSelected,
    deleteElementById,
    updateElement,
  ]);

  // Unified Pointer Engine: Drag Move + 8-Way Resize + Rotation
  const onElementPointerDown = (
    e: React.PointerEvent<SVGGElement>,
    el: DesignerElement,
  ) => {
    setSelectedElId(el.id);
    if (el.locked) return;
    // Save snapshot once before dragging starts
    setHistory((h) => [...h.slice(-24), structuredClone(draft)]);
    setFuture([]);
    pointerActionRef.current = {
      mode: "drag",
      elementId: el.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: el.x,
      origY: el.y,
    };
  };

  const onResizePointerDown = (
    e: React.PointerEvent<SVGElement>,
    el: DesignerElement,
    handle: ResizeHandleType,
  ) => {
    if (el.locked) return;
    setSelectedElId(el.id);
    setHistory((h) => [...h.slice(-24), structuredClone(draft)]);
    setFuture([]);

    if (handle === "rotate") {
      const svgEl = svgWrapRef.current?.querySelector("svg");
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      const centerX = rect.left + ((el.x + el.width / 2) / cardW) * rect.width;
      const centerY = rect.top + ((el.y + el.height / 2) / cardH) * rect.height;
      pointerActionRef.current = {
        mode: "rotate",
        elementId: el.id,
        centerX,
        centerY,
      };
      return;
    }

    pointerActionRef.current = {
      mode: "resize",
      elementId: el.id,
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: el.x,
      origY: el.y,
      origW: el.width,
      origH: el.height,
      origFontSize: el.fontSize || 3.2,
      elType: el.type,
    };
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const action = pointerActionRef.current;
    if (!action || !svgWrapRef.current) return;
    const svgEl = svgWrapRef.current.querySelector("svg");
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    if (action.mode === "rotate") {
      const angleRad = Math.atan2(
        e.clientY - action.centerY,
        e.clientX - action.centerX,
      );
      let deg = Math.round((angleRad * 180) / Math.PI + 90);
      if (e.shiftKey) deg = Math.round(deg / 15) * 15;
      updateElement(action.elementId, { rotation: deg }, true);
      return;
    }

    const dxMm = ((e.clientX - action.startClientX) / rect.width) * cardW;
    const dyMm = ((e.clientY - action.startClientY) / rect.height) * cardH;

    if (action.mode === "drag") {
      let nextX = Number((action.origX + dxMm).toFixed(1));
      let nextY = Number((action.origY + dyMm).toFixed(1));
      const el = sideDesign.elements.find(
        (item) => item.id === action.elementId,
      );
      let guideX: number | null = null;
      let guideY: number | null = null;

      if (el && snapEnabled) {
        const centerX = nextX + el.width / 2;
        const centerY = nextY + el.height / 2;
        if (Math.abs(centerX - cardW / 2) < 1.2) {
          nextX = Number((cardW / 2 - el.width / 2).toFixed(1));
          guideX = cardW / 2;
        }
        if (Math.abs(centerY - cardH / 2) < 1.2) {
          nextY = Number((cardH / 2 - el.height / 2).toFixed(1));
          guideY = cardH / 2;
        }
      }
      if (el && snapToObjects) {
        const otherElements = sideDesign.elements.filter(
          (item) => item.visible && item.id !== el.id,
        );
        let closestX = 1.2;
        let closestY = 1.2;
        let snapX = 0;
        let snapY = 0;
        const originX = nextX;
        const originY = nextY;

        for (const other of otherElements) {
          const movingX = [
            originX,
            originX + el.width / 2,
            originX + el.width,
          ];
          const targetX = [
            other.x,
            other.x + other.width / 2,
            other.x + other.width,
          ];
          for (const moving of movingX) {
            for (const target of targetX) {
              const distance = target - moving;
              if (Math.abs(distance) < closestX) {
                closestX = Math.abs(distance);
                snapX = distance;
                guideX = target;
              }
            }
          }

          const movingY = [
            originY,
            originY + el.height / 2,
            originY + el.height,
          ];
          const targetY = [
            other.y,
            other.y + other.height / 2,
            other.y + other.height,
          ];
          for (const moving of movingY) {
            for (const target of targetY) {
              const distance = target - moving;
              if (Math.abs(distance) < closestY) {
                closestY = Math.abs(distance);
                snapY = distance;
                guideY = target;
              }
            }
          }
        }
        nextX += snapX;
        nextY += snapY;
      }
      setSnapGuides({ x: guideX, y: guideY });
      updateElement(action.elementId, { x: nextX, y: nextY }, true);
      return;
    }

    if (action.mode === "resize") {
      const minW = 3;
      const minH = 2;
      let nextX = action.origX;
      let nextY = action.origY;
      let nextW = action.origW;
      let nextH = action.origH;

      const h = action.handle;
      if (h.includes("e")) {
        nextW = Math.max(minW, action.origW + dxMm);
      }
      if (h.includes("s")) {
        nextH = Math.max(minH, action.origH + dyMm);
      }
      if (h.includes("w")) {
        const candidateW = Math.max(minW, action.origW - dxMm);
        nextX = action.origX + (action.origW - candidateW);
        nextW = candidateW;
      }
      if (h.includes("n")) {
        const candidateH = Math.max(minH, action.origH - dyMm);
        nextY = action.origY + (action.origH - candidateH);
        nextH = candidateH;
      }

      const patch: Partial<DesignerElement> = {
        x: Number(nextX.toFixed(1)),
        y: Number(nextY.toFixed(1)),
        width: Number(nextW.toFixed(1)),
        height: Number(nextH.toFixed(1)),
      };

      // When resizing a text box vertically or from corners, scale fontSize smoothly too!
      if (action.elType === "text" && (h.includes("n") || h.includes("s"))) {
        const scaleRatio = nextH / Math.max(action.origH, 1);
        patch.fontSize = Number(
          Math.max(1.6, Math.min(18, action.origFontSize * scaleRatio)).toFixed(
            1,
          ),
        );
      }

      updateElement(action.elementId, patch, true);
    }
  };

  const onCanvasPointerUp = () => {
    pointerActionRef.current = null;
    setSnapGuides({});
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: "svg_layer" | "image_layer" | "background" | "watermark",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const dataUrl = reader.result;
      if (mode === "svg_layer") {
        addElement("svg", undefined, file.name.replace(/\.svg$/i, ""), {
          imageUrl: dataUrl,
          width: 26,
          height: 26,
        });
        toast("SVG Added to Canvas", {
          description: "Drag any handle to resize or move anywhere on the card.",
          variant: "success",
        });
      } else if (mode === "image_layer") {
        addElement("image", undefined, file.name.replace(/\.[^.]+$/, ""), {
          imageUrl: dataUrl,
          width: 24,
          height: 18,
          borderRadius: 1,
        });
        toast("Image Added to Canvas", {
          description: "Use the side and corner handles to resize freely.",
          variant: "success",
        });
      } else if (mode === "background") {
        updateSideDesign((s) => ({ ...s, backgroundImage: dataUrl }));
        toast("Card Background Applied", {
          description: `Applied ${file.name} to ${side} side.`,
          variant: "success",
        });
      } else {
        updateWatermark({ enabled: true, customLogoUrl: dataUrl });
        toast("Watermark Logo Uploaded", {
          description: "School logo watermark is now active.",
          variant: "success",
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const applyTheme = (theme: (typeof CARD_THEMES)[number]) => {
    updateSideDesign((s) => ({
      ...s,
      backgroundColor: theme.bg,
      backgroundGradient: {
        enabled: theme.grad,
        from: theme.from,
        to: theme.to,
        angle: 135,
      },
    }));
    toast(`Theme Applied: ${theme.name}`, { variant: "success" });
  };

  const toggleOrientation = (orientation: CardOrientation) => {
    commitDraft((prev) => ({ ...prev, orientation }));
  };

  const createBlankTemplate = (orientation: CardOrientation) => {
    const newTemplate: IDCardTemplate = {
      id: `tpl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: "Untitled ID Card",
      category: "School ID Cards",
      orientation,
      hasBackSide: true,
      accentColor: "#4338CA",
      front: { backgroundColor: "#FFFFFF", elements: [] },
      back: { backgroundColor: "#FFFFFF", elements: [] },
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    saveTemplate(newTemplate);
    setSelectedTemplateId(newTemplate.id);
    setDraft(newTemplate);
    setHistory([]);
    setFuture([]);
    setSide("front");
    setSelectedElId(null);
    setLeftTab("add");
    setCopiedElement(null);
    setShowNewTemplateOptions(false);
    toast("Blank ID card created", {
      description: "Start from scratch by adding text, shapes, or graphics.",
      variant: "success",
    });
  };

  const handleSave = () => {
    saveTemplate({
      ...draft,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    toast("ID Card Design Saved!", {
      description: `"${draft.name}" updated for all assigned schools & A4 Print Center.`,
      variant: "success",
    });
  };

  const handleExportSVG = () => {
    const svgNode = svgWrapRef.current?.querySelector("svg");
    if (!svgNode) return;
    const blob = new Blob([svgNode.outerHTML], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${draft.name.toLowerCase().replace(/\s+/g, "-")}-${side}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Vector SVG Exported", { variant: "info" });
  };

  const basePxWidth = draft.orientation === "vertical" ? 270 : 450;
  const scaledWidth = Math.round((basePxWidth * zoom) / 100);
  useEffect(() => {
    if (!showRuler) return;
    const stage = canvasStageRef.current;
    const card = svgWrapRef.current;
    if (!stage || !card) return;

    const updateRulerLayout = () => {
      const nextLayout = {
        width: stage.clientWidth,
        height: stage.clientHeight,
        cardWidth: card.clientWidth,
        cardHeight: card.clientHeight,
      };
      setRulerLayout((current) =>
        current.width === nextLayout.width &&
        current.height === nextLayout.height &&
        current.cardWidth === nextLayout.cardWidth &&
        current.cardHeight === nextLayout.cardHeight
          ? current
          : nextLayout,
      );
    };

    const observer = new ResizeObserver(updateRulerLayout);
    observer.observe(stage);
    observer.observe(card);
    updateRulerLayout();
    return () => observer.disconnect();
  }, [showRuler, scaledWidth, cardW, cardH, side]);
  const rulerScaleX = rulerLayout.cardWidth / cardW;
  const rulerScaleY = rulerLayout.cardHeight / cardH;
  const rulerCardLeft = (rulerLayout.width - rulerLayout.cardWidth) / 2;
  const rulerCardTop = (rulerLayout.height - rulerLayout.cardHeight) / 2;
  const rulerXStep = rulerScaleX * 5;
  const rulerYStep = rulerScaleY * 5;
  const rulerXStart =
    rulerXStep > 0 ? Math.ceil(-rulerCardLeft / rulerXStep) : 0;
  const rulerXEnd =
    rulerXStep > 0
      ? Math.floor((rulerLayout.width - rulerCardLeft) / rulerXStep)
      : -1;
  const rulerYStart =
    rulerYStep > 0 ? Math.ceil(-rulerCardTop / rulerYStep) : 0;
  const rulerYEnd =
    rulerYStep > 0
      ? Math.floor((rulerLayout.height - rulerCardTop) / rulerYStep)
      : -1;

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-50 flex h-[100dvh] flex-col gap-3 overflow-y-auto bg-[#F1F5F9] p-3 sm:p-4 xl:overflow-hidden"
          : "space-y-3"
      }
    >
      {/* Hidden File Inputs */}
      <input
        ref={svgFileInputRef}
        type="file"
        accept=".svg,image/svg+xml"
        onChange={(e) => handleFileUpload(e, "svg_layer")}
        className="hidden"
      />
      <input
        ref={imageFileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={(e) => handleFileUpload(e, "image_layer")}
        className="hidden"
      />
      <input
        ref={bgFileInputRef}
        type="file"
        accept=".svg,image/svg+xml,image/png,image/jpeg"
        onChange={(e) => handleFileUpload(e, "background")}
        className="hidden"
      />
      <input
        ref={wmFileInputRef}
        type="file"
        accept="image/*,.svg"
        onChange={(e) => handleFileUpload(e, "watermark")}
        className="hidden"
      />

      {/* Top Studio Header Bar */}
      <Card className="shrink-0 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 pr-2 border-r border-slate-200">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 leading-tight">
                CARDEXA Design Studio
              </p>
              <p className="text-[10px] text-slate-500">
                Click to select • Double-click text to edit • Drag handles to resize
              </p>
            </div>
          </div>

          {!lockedSchoolId && (
            <select
              value={selectedTemplateId}
              onChange={(e) => switchTemplate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800"
            >
              {templates.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          )}
          {!lockedSchoolId && (
            <div className="relative">
              <Button
  size="xs"
  variant="primary"
  onClick={() =>
    setShowNewTemplateOptions((showOptions) => !showOptions)
  }
  aria-expanded={showNewTemplateOptions}
  title="Create a blank ID card design"
  className="!bg-rgb(79, 71, 230) !text-white hover:!bg-blue-700"
>
  <Plus className="h-3.5 w-3.5" /> Blank ID Card
</Button>
              {showNewTemplateOptions && (
                <div className="absolute left-0 top-full z-[60] mt-1 min-w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Choose orientation
                  </p>
                  {(["horizontal", "vertical"] as const).map(
                    (orientation) => (
                      <button
                        key={orientation}
                        type="button"
                        onClick={() => createBlankTemplate(orientation)}
                        className="w-full rounded-lg px-2 py-2 text-left text-xs font-medium capitalize text-slate-700 hover:bg-brand-50 hover:text-brand-700"
                      >
                        {orientation} ID card
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>
          )}

          {/* Undo / Redo */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              title="Undo (Ctrl+Z)"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              title="Redo (Ctrl+Y)"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Front / Back 3D Flip Toggle */}
          {/* <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setSide("front");
                setSelectedElId(null);
              }}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                side === "front"
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Front Side
            </button>
            <button
              type="button"
              onClick={() => {
                setSide("back");
                setSelectedElId(null);
              }}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                side === "back"
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Back Side
            </button>
          </div> */}

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => toggleOrientation("horizontal")}
              className={`rounded-lg px-2.5 py-1 font-semibold ${
                draft.orientation === "horizontal"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Horizontal
            </button>
            <button
              type="button"
              onClick={() => toggleOrientation("vertical")}
              className={`rounded-lg px-2.5 py-1 font-semibold ${
                draft.orientation === "vertical"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Vertical
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="xs"
            variant={showGrid ? "secondary" : "outline"}
            onClick={() => setShowGrid((v) => !v)}
          >
            <Grid className="h-3.5 w-3.5" /> Grid
          </Button>
          <Button
            size="xs"
            variant={showRuler ? "secondary" : "outline"}
            onClick={() => setShowRuler((visible) => !visible)}
            aria-pressed={showRuler}
            title="Show or hide canvas rulers"
          >
            <Ruler className="h-3.5 w-3.5" /> Ruler
          </Button>
          <Button
            size="xs"
            variant={showGuidelines ? "secondary" : "outline"}
            onClick={() => setShowGuidelines((visible) => !visible)}
            aria-pressed={showGuidelines}
            title="Show or hide center and margin guidelines"
          >
            <ScanLine className="h-3.5 w-3.5" /> Guidelines
          </Button>
          <Button
            size="xs"
            variant={showAlignmentGuides ? "secondary" : "outline"}
            onClick={() => setShowAlignmentGuides((visible) => !visible)}
            aria-pressed={showAlignmentGuides}
            title="Show or hide alignment guides while moving elements"
          >
            <Crosshair className="h-3.5 w-3.5" /> Alignment Guide
          </Button>
          <Button
            size="xs"
            variant={snapToObjects ? "secondary" : "outline"}
            onClick={() => setSnapToObjects((enabled) => !enabled)}
            aria-pressed={snapToObjects}
            title="Snap elements to the edges and centers of other elements"
          >
            <Magnet className="h-3.5 w-3.5" /> Snap to object
          </Button>
          <Button
            size="xs"
            variant={snapEnabled ? "secondary" : "outline"}
            onClick={() => setSnapEnabled((v) => !v)}
          >
            <Crosshair className="h-3.5 w-3.5" /> Center snap: {snapEnabled ? "ON" : "OFF"}
          </Button>
         
          <Button size="xs" variant="outline" onClick={handleExportSVG}>
            <Download className="h-3.5 w-3.5" /> Export SVG
          </Button>
          <Button size="xs" variant="primary" onClick={handleSave}>
            <Save className="h-3.5 w-3.5" /> Save Design
          </Button>
           <Button
            size="xs"
            variant="outline"
            onClick={() => setIsFullscreen((v) => !v)}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            {isFullscreen ? "Exit Full Screen" : "Full Screen"}
          </Button>
        </div>
      </Card>

      {/* Canva-Style Floating Contextual Toolbar (Always visible when an element is selected) */}
      <Card className="shrink-0 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 bg-white border-brand-100">
        {selectedEl ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="violet" className="capitalize">
                {selectedEl.label}
              </Badge>

              {selectedEl.type === "text" && (
                <>
                  <select
                    value={selectedEl.fontFamily || "Inter, Arial, sans-serif"}
                    onChange={(e) =>
                      updateElement(selectedEl.id, {
                        fontFamily: e.target.value,
                      })
                    }
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800"
                  >
                    {FONT_FAMILIES.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>

                  {/* Font size quick stepper */}
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        updateElement(selectedEl.id, {
                          fontSize: Math.max(
                            1.5,
                            Number(
                              ((selectedEl.fontSize || 3.2) - 0.4).toFixed(1),
                            ),
                          ),
                        })
                      }
                      className="px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
                    >
                      −
                    </button>
                    <span className="px-2 text-xs font-semibold text-slate-800">
                      {(selectedEl.fontSize || 3.2).toFixed(1)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateElement(selectedEl.id, {
                          fontSize: Math.min(
                            18,
                            Number(
                              ((selectedEl.fontSize || 3.2) + 0.4).toFixed(1),
                            ),
                          ),
                        })
                      }
                      className="px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>

                  {/* Bold / Italic */}
                  <button
                    type="button"
                    onClick={() =>
                      updateElement(selectedEl.id, {
                        fontWeight:
                          selectedEl.fontWeight === "bold" ? "normal" : "bold",
                      })
                    }
                    className={`rounded-lg border p-1.5 ${
                      selectedEl.fontWeight === "bold"
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                    title="Bold"
                  >
                    <Bold className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateElement(selectedEl.id, {
                        fontStyle:
                          selectedEl.fontStyle === "italic"
                            ? "normal"
                            : "italic",
                      })
                    }
                    className={`rounded-lg border p-1.5 ${
                      selectedEl.fontStyle === "italic"
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                    title="Italic"
                  >
                    <Italic className="h-3.5 w-3.5" />
                  </button>

                  {/* Text Color */}
                  <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs cursor-pointer">
                    <span className="text-[11px] text-slate-500">Color</span>
                    <span
                      className="relative grid h-5 w-5 place-items-center overflow-hidden rounded-full"
                      style={MULTICOLOR_SWATCH_STYLE}
                    >
                      <Palette className="h-3 w-3 text-white" />
                      <input
                        type="color"
                        aria-label="Text color"
                        value={
                          parseColorValue(getElementColorValue(selectedEl)).hex
                        }
                        onChange={(e) =>
                          applySelectedColor(e.target.value)
                        }
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      />
                    </span>
                  </label>
                </>
              )}

              {isInfoIcon(selectedEl) && (
                <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs cursor-pointer">
                  <span className="text-[11px] text-slate-500">Color</span>
                  <span
                    className="relative grid h-5 w-5 place-items-center overflow-hidden rounded-full"
                    style={MULTICOLOR_SWATCH_STYLE}
                  >
                    <Palette className="h-3 w-3 text-white" />
                    <input
                      type="color"
                      aria-label="Graphic icon color"
                      value={
                        parseColorValue(getElementColorValue(selectedEl)).hex
                      }
                      onChange={(e) => applySelectedColor(e.target.value)}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </span>
                </label>
              )}

              {["rect", "circle", "triangle", "star"].includes(
                selectedEl.type,
              ) && (
                <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs cursor-pointer">
                  <span className="text-[11px] text-slate-500">Fill</span>
                  <span
                    className="relative grid h-5 w-5 place-items-center overflow-hidden rounded-full"
                    style={MULTICOLOR_SWATCH_STYLE}
                  >
                    <Palette className="h-3 w-3 text-white" />
                    <input
                      type="color"
                      aria-label="Shape fill color"
                      value={
                        parseColorValue(selectedEl.fill || "#4338CA").hex
                      }
                      onChange={(e) =>
                        applySelectedColor(e.target.value)
                      }
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </span>
                </label>
              )}

              {selectedEl.type === "line" && (
                <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs cursor-pointer">
                  <span className="text-[11px] text-slate-500">Line Color</span>
                  <span
                    className="relative grid h-5 w-5 place-items-center overflow-hidden rounded-full"
                    style={MULTICOLOR_SWATCH_STYLE}
                  >
                    <Palette className="h-3 w-3 text-white" />
                    <input
                      type="color"
                      aria-label="Line color"
                      value={
                        parseColorValue(selectedEl.stroke || "#4338CA").hex
                      }
                      onChange={(e) =>
                        updateElement(selectedEl.id, { stroke: e.target.value })
                      }
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </span>
                </label>
              )}

              <div className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 p-0.5">
                <button
                  type="button"
                  onClick={copySelected}
                  title="Copy (Ctrl+C)"
                  aria-label="Copy selected layer"
                  className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  disabled={!selectedEl}
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={pasteCopied}
                  title="Paste (Ctrl+V)"
                  aria-label="Paste copied layer"
                  className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  disabled={!copiedElement}
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={cutSelected}
                  title="Cut (Ctrl+X)"
                  aria-label="Cut selected layer"
                  className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  disabled={!selectedEl || selectedEl.locked}
                >
                  <Scissors className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={duplicateSelected}
                  title="Duplicate (Ctrl+D)"
                  aria-label="Duplicate selected layer"
                  className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  disabled={!selectedEl}
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>

              {selectedEl.type === "text" && (
                <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] text-slate-600">
                  Align
                  <select
                    aria-label="Text alignment"
                    value={selectedEl.align || "left"}
                    onChange={(e) =>
                      updateElement(selectedEl.id, {
                        align: e.target.value as "left" | "center" | "right",
                      })
                    }
                    className="bg-transparent outline-none"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </label>
              )}

              {/* Quick Align */}
              <div className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 p-0.5">
                <button
                  type="button"
                  onClick={() => alignSelected("left")}
                  title="Align Left"
                  className="p-1 rounded hover:bg-slate-100"
                >
                  <AlignLeft className="h-3.5 w-3.5 text-slate-600" />
                </button>
                <button
                  type="button"
                  onClick={() => alignSelected("centerX")}
                  title="Center Horizontally"
                  className="p-1 rounded hover:bg-slate-100"
                >
                  <AlignCenter className="h-3.5 w-3.5 text-slate-600" />
                </button>
                <button
                  type="button"
                  onClick={() => alignSelected("right")}
                  title="Align Right"
                  className="p-1 rounded hover:bg-slate-100"
                >
                  <AlignRight className="h-3.5 w-3.5 text-slate-600" />
                </button>
                <button
                  type="button"
                  onClick={() => alignSelected("top")}
                  title="Align Top"
                  className="p-1 rounded hover:bg-slate-100"
                >
                  <AlignStartVertical className="h-3.5 w-3.5 text-slate-600" />
                </button>
                <button
                  type="button"
                  onClick={() => alignSelected("centerY")}
                  title="Center Vertically"
                  className="p-1 rounded hover:bg-slate-100"
                >
                  <AlignCenterVertical className="h-3.5 w-3.5 text-slate-600" />
                </button>
                <button
                  type="button"
                  onClick={() => alignSelected("bottom")}
                  title="Align Bottom"
                  className="p-1 rounded hover:bg-slate-100"
                >
                  <AlignEndVertical className="h-3.5 w-3.5 text-slate-600" />
                </button>
              </div>
              {selectedEl.type === "text" && (
                <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] text-slate-600">
                  Line spacing
                  <input
                    type="number"
                    aria-label="Line spacing"
                    min={0.8}
                    max={2.5}
                    step={0.1}
                    value={selectedEl.lineSpacing ?? 1.2}
                    onChange={(e) => {
                      const spacing = Number(e.target.value);
                      if (Number.isFinite(spacing)) {
                        updateElement(selectedEl.id, {
                          lineSpacing: Math.max(0.8, Math.min(2.5, spacing)),
                        });
                      }
                    }}
                    className="w-12 bg-transparent text-center outline-none"
                  />
                </label>
              )}
              {selectedEl.type === "text" && (
                <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] text-slate-600">
                  Letter space
                  <input
                    type="number"
                    aria-label="Letter space"
                    min={0}
                    max={2}
                    step={0.1}
                    value={selectedEl.letterSpacing || 0}
                    onChange={(e) =>
                      updateElement(selectedEl.id, {
                        letterSpacing: Number(e.target.value),
                      })
                    }
                    className="w-12 bg-transparent text-center outline-none"
                  />
                </label>
              )}
            </div>

            {/* Right Quick Actions */}
            <div className="flex items-center gap-1">
              <Button
                size="xs"
                variant="outline"
                onClick={() => moveLayer(selectedEl.id, "up")}
                title="Bring Forward"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() => moveLayer(selectedEl.id, "down")}
                title="Send Backward"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() =>
                  updateElement(selectedEl.id, { locked: !selectedEl.locked })
                }
              >
                {selectedEl.locked ? (
                  <Lock className="h-3.5 w-3.5 text-amber-600" />
                ) : (
                  <Unlock className="h-3.5 w-3.5" />
                )}
                {selectedEl.locked ? "Locked" : "Lock"}
              </Button>
              <Button
                size="xs"
                variant="danger"
                onClick={() => deleteElementById(selectedEl.id)}
                disabled={selectedEl.locked}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <MousePointerClick className="h-4 w-4 text-brand-500" />
            <span>
              <strong>Tip:</strong> Click any text, photo, logo, or shape on the
              card to resize with the side and corner handles, rotate, or
              change colors.
            </span>
          </div>
        )}
      </Card>

      {/* Main 3-Zone Studio Grid */}
      <div
        className={`grid gap-3 items-stretch xl:grid-cols-12 ${
          isFullscreen ? "xl:flex-1 xl:min-h-0" : ""
        }`}
      >
        {/* LEFT RAIL + TOOL DRAWER */}
        <Card
          className={`xl:col-span-2 flex overflow-hidden ${
            isFullscreen ? "xl:h-full xl:min-h-0" : "min-h-[580px]"
          }`}
        >
          {/* Vertical Icon Rail */}
          <div className="w-[62px] bg-navy-900 text-slate-300 flex flex-col items-center py-2.5 gap-1 shrink-0">
            {(
              [
                { id: "add", label: "Element", icon: Shapes },
                { id: "fields", label: "Fields", icon: Database },
                { id: "themes", label: "Themes", icon: Palette },
                { id: "upload", label: "Upload", icon: Upload },
                { id: "watermark", label: "Mark", icon: Sparkles },
                { id: "layers", label: "Layers", icon: Layers },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeftTab(tab.id)}
                  className={`w-[90%] mx-auto box-border px-1.5 py-2 rounded-xl flex flex-col items-center gap-0.5 text-[10px] font-semibold m-0 transition ${
                    active
                      ? "bg-blue-700 text-white shadow-sm"
                      : "text-slate-400 hover:bg-navy-800 hover:text-blue-700"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Drawer Panel */}
          <div
            className={`flex-1 p-3.5 space-y-4 overflow-y-auto ${
              isFullscreen
                ? "h-full max-h-full"
                : "max-h-[calc(100vh_-_220px)]"
            }`}
          >
            {leftTab === "add" && (
              <>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Click Text
                  </p>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        addElement("text", "SCHOOL NAME", "Heading", {
                          fontSize: 5,
                          fontWeight: "bold",
                          width: 54,
                          height: 7,
                        })
                      }
                      className="w-full text-left rounded-xl border border-slate-200 px-3 py-2 hover:border-brand-400 hover:bg-brand-50/40 transition"
                    >
                      <span className="block text-sm font-bold text-slate-900">
                        Add a Heading
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Large bold title
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        addElement("text", "Subheading Text", "Subheading", {
                          fontSize: 3.5,
                          fontWeight: "semibold",
                          width: 46,
                          height: 5.5,
                        })
                      }
                      className="w-full text-left rounded-xl border border-slate-200 px-3 py-1.5 hover:border-brand-400 hover:bg-brand-50/40 transition"
                    >
                      <span className="block text-xs font-semibold text-slate-800">
                        Add a Subheading
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        addElement("text", "Label: Value", "Body Text", {
                          fontSize: 2.7,
                          fontWeight: "normal",
                          width: 40,
                          height: 4.5,
                        })
                      }
                      className="w-full text-left rounded-xl border border-slate-200 px-3 py-1.5 hover:border-brand-400 hover:bg-brand-50/40 transition"
                    >
                      <span className="block text-[11px] text-slate-600">
                        Add small body text
                      </span>
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Shapes & Graphics
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      {
                        label: "Rectangle",
                        icon: Square,
                        run: () => addElement("rect", undefined, "Rectangle"),
                      },
                      {
                        label: "Header Bar",
                        icon: Square,
                        run: () =>
                          addElement("rect", undefined, "Header Banner", {
                            x: 0,
                            y: 0,
                            width: cardW,
                            height: 14,
                            fill: "#1E3A8A",
                            borderRadius: 0,
                          }),
                      },
                      {
                        label: "Circle",
                        icon: Circle,
                        run: () => addElement("circle", undefined, "Circle"),
                      },
                      {
                        label: "Triangle",
                        icon: Triangle,
                        run: () =>
                          addElement("triangle", undefined, "Triangle"),
                      },
                      {
                        label: "Star Badge",
                        icon: Star,
                        run: () => addElement("star", undefined, "Star"),
                      },
                      {
                        label: "Pill Badge",
                        icon: Square,
                        run: () =>
                          addElement("rect", undefined, "Pill Badge", {
                            width: 32,
                            height: 6.5,
                            borderRadius: 3.2,
                            fill: "#4F46E5",
                          }),
                      },
                      {
                        label: "Divider Line",
                        icon: Minus,
                        run: () =>
                          addElement("line", undefined, "Divider Line"),
                      },
                      {
                        label: "Photo Box",
                        icon: ImageIcon,
                        run: () =>
                          addElement("photo", undefined, "Student Photo"),
                      },
                      {
                        label: "School Logo",
                        icon: Sparkles,
                        run: () => addElement("logo", undefined, "School Logo"),
                      },
                      {
                        label: "QR Code",
                        icon: QrCode,
                        run: () => addElement("qr", undefined, "QR Code"),
                      },
                      {
                        label: "Barcode",
                        icon: Barcode,
                        run: () => addElement("barcode", undefined, "Barcode"),
                      },
                      {
                        label: "Signature",
                        icon: Type,
                        run: () =>
                          addElement(
                            "text",
                            "Principal Signature",
                            "Signature",
                            {
                              fontSize: 2.3,
                              fontStyle: "italic",
                              color: "#475569",
                              width: 28,
                              height: 4,
                            },
                          ),
                      },
                    ].map((tool) => {
                      const Icon = tool.icon;
                      return (
                        <button
                          key={tool.label}
                          type="button"
                          onClick={tool.run}
                          className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-[11px] font-medium text-slate-700 hover:border-brand-400 hover:bg-brand-50/40 transition"
                        >
                          <Icon className="h-3.5 w-3.5 text-brand-600 shrink-0" />
                          <span className="truncate">{tool.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="border-t border-slate-100 pt-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Contact & Info Icons
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CARD_INFO_ICONS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1E3A8A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${item.paths}</svg>`;
                            const width = 8;
                            const height = 8;
                            addElement("svg", undefined, `${item.label} Icon`, {
                              imageUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`,
                              x: Number(((cardW - width) / 2).toFixed(1)),
                              y: Number(((cardH - height) / 2).toFixed(1)),
                              width,
                              height,
                            });
                          }}
                          className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-[11px] font-medium text-slate-700 transition hover:border-brand-400 hover:bg-brand-50/40"
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {leftTab === "fields" && (
              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Auto-Fill Student Fields
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Click any field to drop it onto the ID card. It
                    automatically fills with each student&apos;s real info!
                  </p>
                </div>
                <div className="space-y-1.5">
                  {DYNAMIC_FIELDS.map((field) => (
                    <button
                      key={field.token}
                      type="button"
                      onClick={() =>
                        addElement("text", field.token, field.label)
                      }
                      className="w-full flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs hover:border-brand-400 hover:bg-brand-50/40 transition"
                    >
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <Plus className="h-3.5 w-3.5 text-brand-600" />
                        {field.label}
                      </span>
                      <code className="text-[10px] text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                        {field.token}
                      </code>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {leftTab === "themes" && (
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    1-Click Color Themes
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {CARD_THEMES.map((theme) => (
                      <button
                        key={theme.name}
                        type="button"
                        onClick={() => applyTheme(theme)}
                        className="rounded-xl border border-slate-200 p-2 text-left hover:border-brand-400 transition"
                      >
                        <div
                          className="h-8 w-full rounded-lg border border-slate-200 mb-1.5"
                          style={{
                            background: theme.grad
                              ? `linear-gradient(135deg, ${theme.from}, ${theme.to})`
                              : theme.bg,
                          }}
                        />
                        <span className="text-[11px] font-semibold text-slate-800 block truncate">
                          {theme.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Solid or Gradient Background
                  </p>
                  <label className="flex items-center justify-between text-xs font-medium text-slate-700 cursor-pointer">
                    <span>Use 2-Color Gradient</span>
                    <input
                      type="checkbox"
                      checked={Boolean(sideDesign.backgroundGradient?.enabled)}
                      onChange={(e) =>
                        updateSideDesign((s) => ({
                          ...s,
                          backgroundGradient: {
                            enabled: e.target.checked,
                            from: s.backgroundGradient?.from || "#FFFFFF",
                            to: s.backgroundGradient?.to || "#EEF2FF",
                            angle: s.backgroundGradient?.angle ?? 135,
                          },
                        }))
                      }
                      className="h-4 w-4 accent-brand-600"
                    />
                  </label>

                  {sideDesign.backgroundGradient?.enabled ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 block">
                            Color 1
                          </span>
                          <input
                            type="color"
                            value={sideDesign.backgroundGradient.from}
                            onChange={(e) => {
                              recordRecentColor(e.target.value);
                              updateSideDesign((s) => ({
                                ...s,
                                backgroundGradient: {
                                  ...s.backgroundGradient!,
                                  from: e.target.value,
                                },
                              }));
                            }}
                            className="h-8 w-full rounded-lg border border-slate-200 cursor-pointer"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">
                            Color 2
                          </span>
                          <input
                            type="color"
                            value={sideDesign.backgroundGradient.to}
                            onChange={(e) => {
                              recordRecentColor(e.target.value);
                              updateSideDesign((s) => ({
                                ...s,
                                backgroundGradient: {
                                  ...s.backgroundGradient!,
                                  to: e.target.value,
                                },
                              }));
                            }}
                            className="h-8 w-full rounded-lg border border-slate-200 cursor-pointer"
                          />
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500">
                          Gradient Angle ({sideDesign.backgroundGradient.angle}
                          °)
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          value={sideDesign.backgroundGradient.angle}
                          onChange={(e) =>
                            updateSideDesign((s) => ({
                              ...s,
                              backgroundGradient: {
                                ...s.backgroundGradient!,
                                angle: Number(e.target.value),
                              },
                            }))
                          }
                          className="w-full accent-brand-600"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={sideDesign.backgroundColor}
                        onChange={(e) => {
                          recordRecentColor(e.target.value);
                          updateSideDesign((s) => ({
                            ...s,
                            backgroundColor: e.target.value,
                          }));
                        }}
                        className="h-9 w-12 rounded-lg border border-slate-200 cursor-pointer"
                      />
                      <div className="flex flex-wrap gap-1">
                        {QUICK_SWATCHES.slice(0, 6).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              recordRecentColor(c);
                              updateSideDesign((s) => ({
                                ...s,
                                backgroundColor: c,
                              }));
                            }}
                            className="h-5 w-5 rounded border border-slate-300"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {leftTab === "upload" && (
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Upload SVG, Logos & Images
                </p>

                <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/40 p-3 space-y-2 text-center">
                  <p className="text-xs font-semibold text-slate-800">
                    Upload SVG Graphic
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Vector icons, crests, ribbons, badges — drag & resize freely
                  </p>
                  <Button
                    size="xs"
                    variant="primary"
                    className="w-full"
                    onClick={() => svgFileInputRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5" /> Add SVG Layer
                  </Button>
                </div>

                <div className="rounded-xl border border-dashed border-violet-300 bg-violet-50/40 p-3 space-y-2 text-center">
                  <p className="text-xs font-semibold text-slate-800">
                    Upload PNG / JPG Image
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Principal signature, school stamp, sticker, or custom photo
                  </p>
                  <Button
                    size="xs"
                    variant="outline"
                    className="w-full"
                    onClick={() => imageFileInputRef.current?.click()}
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-violet-600" /> Add
                    Image Layer
                  </Button>
                </div>

                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 space-y-2 text-center">
                  <p className="text-xs font-semibold text-slate-800">
                    Full Card Background
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Upload a full SVG/PNG backdrop for the {side} side
                  </p>
                  <div className="flex gap-1.5">
                    <Button
                      size="xs"
                      variant="outline"
                      className="flex-1"
                      onClick={() => bgFileInputRef.current?.click()}
                    >
                      <Upload className="h-3.5 w-3.5" /> Set Backdrop
                    </Button>
                    {sideDesign.backgroundImage && (
                      <Button
                        size="xs"
                        variant="danger"
                        onClick={() =>
                          updateSideDesign((s) => ({
                            ...s,
                            backgroundImage: undefined,
                          }))
                        }
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {leftTab === "watermark" && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    School Logo Watermark
                  </p>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={watermark.enabled}
                      onChange={(e) =>
                        updateWatermark({ enabled: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-brand-600"
                    />
                    {watermark.enabled ? "ON" : "OFF"}
                  </label>
                </div>

                <Button
                  size="xs"
                  variant="outline"
                  className="w-full"
                  onClick={() => wmFileInputRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" /> Upload School Logo
                  (PNG/SVG)
                </Button>
                {watermark.customLogoUrl && (
                  <Button
                    size="xs"
                    variant="ghost"
                    className="w-full text-red-600"
                    onClick={() =>
                      updateWatermark({ customLogoUrl: undefined })
                    }
                  >
                    Reset to Default School Emblem
                  </Button>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateWatermark({ enabled: true, tiled: false })
                    }
                    className={`rounded-lg border py-1.5 text-xs font-semibold ${
                      !watermark.tiled
                        ? "border-brand-600 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Center Crest
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateWatermark({ enabled: true, tiled: true })
                    }
                    className={`rounded-lg border py-1.5 text-xs font-semibold ${
                      watermark.tiled
                        ? "border-brand-600 bg-brand-50 text-brand-700"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Tiled Pattern
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div>
                    <div className="flex justify-between text-slate-600 mb-0.5">
                      <span>Opacity</span>
                      <span className="font-semibold">
                        {Math.round(watermark.opacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.03}
                      max={0.35}
                      step={0.01}
                      value={watermark.opacity}
                      onChange={(e) =>
                        updateWatermark({
                          enabled: true,
                          opacity: Number(e.target.value),
                        })
                      }
                      className="w-full accent-brand-600"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-600 mb-0.5">
                      <span>Size</span>
                      <span className="font-semibold">
                        {Math.round(watermark.scale * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.4}
                      max={1.6}
                      step={0.05}
                      value={watermark.scale}
                      onChange={(e) =>
                        updateWatermark({
                          enabled: true,
                          scale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-brand-600"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-slate-600 mb-0.5">
                      <span>Rotation</span>
                      <span className="font-semibold">
                        {watermark.rotation}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-45}
                      max={45}
                      step={1}
                      value={watermark.rotation}
                      onChange={(e) =>
                        updateWatermark({
                          enabled: true,
                          rotation: Number(e.target.value),
                        })
                      }
                      className="w-full accent-brand-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {leftTab === "layers" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Layers ({sideDesign.elements.length})
                  </p>
                  <span className="text-[10px] text-slate-400">
                    Drag to reorder · Top = Front
                  </span>
                </div>
                <div className="space-y-1.5">
                  {[...sideDesign.elements].reverse().map((el) => {
                    const active = selectedElId === el.id;
                    return (
                      <div
                        key={el.id}
                        draggable
                        onClick={() => setSelectedElId(el.id)}
                        onDragStart={(event) => {
                          setDraggedLayerId(el.id);
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData("text/plain", el.id);
                        }}
                        onDragOver={(event) => {
                          event.preventDefault();
                          event.dataTransfer.dropEffect = "move";
                        }}
                        onDrop={(event) => {
                          event.preventDefault();
                          const sourceId =
                            draggedLayerId ||
                            event.dataTransfer.getData("text/plain");
                          if (sourceId) reorderLayers(sourceId, el.id);
                          setDraggedLayerId(null);
                        }}
                        onDragEnd={() => setDraggedLayerId(null)}
                        className={`flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2 text-xs cursor-pointer transition ${
                          draggedLayerId === el.id
                            ? "opacity-40"
                            : active
                            ? "border-brand-500 bg-brand-50 text-brand-900 shadow-sm"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="truncate font-medium">
                            {el.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            draggable={false}
                            onClick={(e) => {
                              e.stopPropagation();
                              moveLayer(el.id, "up");
                            }}
                            className="p-1 rounded hover:bg-slate-200/70"
                            title="Bring Forward"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            draggable={false}
                            onClick={(e) => {
                              e.stopPropagation();
                              moveLayer(el.id, "down");
                            }}
                            className="p-1 rounded hover:bg-slate-200/70"
                            title="Send Backward"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            draggable={false}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateElement(el.id, { visible: !el.visible });
                            }}
                            className="p-1 rounded hover:bg-slate-200/70"
                          >
                            {el.visible ? (
                              <Eye className="h-3 w-3" />
                            ) : (
                              <EyeOff className="h-3 w-3 text-slate-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            draggable={false}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateElement(el.id, { locked: !el.locked });
                            }}
                            className="p-1 rounded hover:bg-slate-200/70"
                          >
                            {el.locked ? (
                              <Lock className="h-3 w-3 text-amber-600" />
                            ) : (
                              <Unlock className="h-3 w-3 text-slate-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteElementById(el.id);
                            }}
                            className="p-1 rounded hover:bg-red-100 text-red-500"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* CENTER LARGE-SCALE INTERACTIVE CANVAS */}
        <Card
          className={`xl:col-span-7 p-4 flex flex-col items-center justify-between bg-slate-100/90 ${
            isFullscreen
              ? "xl:h-full xl:min-h-0"
              : "min-h-[580px] xl:min-h-[calc(100vh_-_220px)]"
          }`}
        >
          {/* Canvas Top Strip */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              {!lockedSchoolId && (
                <select
                  value={previewSchoolId}
                  onChange={(e) => setPreviewSchoolId(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {schools.map((s) => (
                    <option key={s.id} value={s.id}>
                      Preview: {s.name}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => setShowRawPlaceholders((v) => !v)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  showRawPlaceholders
                    ? "border-brand-400 bg-brand-50 text-brand-700"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {showRawPlaceholders ? "{{Tags}}" : "Live Data"}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  setSide((s) => (s === "front" ? "back" : "front"));
                  setSelectedElId(null);
                }}
              >
                <FlipHorizontal className="h-3.5 w-3.5 text-brand-600" />
                Flip to {side === "front" ? "Back" : "Front"}
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() => setZoom((z) => Math.max(75, z - 20))}
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="text-xs font-bold text-slate-700 w-11 text-center">
                {zoom}%
              </span>
              <Button
                size="xs"
                variant="outline"
                onClick={() => setZoom((z) => Math.min(250, z + 20))}
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Interactive 3D-Flip + Drag/Resize/Rotate Stage */}
          <div
            ref={canvasStageRef}
            className={`flex-1 min-h-0 w-full flex items-center justify-center overflow-auto touch-none select-none ${
              isFullscreen ? "py-3" : "py-10"
            }`}
            onWheel={(e) => {
              e.preventDefault();
              setZoom((current) =>
                Math.max(75, Math.min(250, current + (e.deltaY < 0 ? 10 : -10))),
              );
            }}
            onPointerMove={onCanvasPointerMove}
            onPointerUp={onCanvasPointerUp}
            onPointerLeave={onCanvasPointerUp}
            style={{ perspective: "1400px", position: "relative" }}
          >
            {showRuler && rulerLayout.width > 0 && (
              <>
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 h-5 w-full"
                  viewBox={`0 0 ${rulerLayout.width} 20`}
                  preserveAspectRatio="none"
                >
                  <rect
                    width={rulerLayout.width}
                    height="20"
                    fill="#F8FAFC"
                  />
                  {Array.from(
                    { length: Math.max(0, rulerXEnd - rulerXStart + 1) },
                    (_, index) => rulerXStart + index,
                  ).map((tickIndex) => {
                    const x = rulerCardLeft + tickIndex * rulerXStep;
                    const major = tickIndex % 2 === 0;
                    return (
                      <g key={`ruler-x-${tickIndex}`}>
                        <line
                          x1={x}
                          y1={major ? 2 : 10}
                          x2={x}
                          y2="20"
                          stroke="#64748B"
                          strokeWidth="0.7"
                        />
                        {major && (
                          <text
                            x={x + 2}
                            y="10"
                            fontSize="8"
                            fill="#334155"
                          >
                            {tickIndex * 5}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-5 h-[calc(100%-20px)] w-6"
                  viewBox={`0 0 24 ${Math.max(1, rulerLayout.height - 20)}`}
                  preserveAspectRatio="none"
                >
                  <rect
                    width="24"
                    height={Math.max(1, rulerLayout.height - 20)}
                    fill="#F8FAFC"
                  />
                  {Array.from(
                    { length: Math.max(0, rulerYEnd - rulerYStart + 1) },
                    (_, index) => rulerYStart + index,
                  ).map((tickIndex) => {
                    const y = rulerCardTop + tickIndex * rulerYStep - 20;
                    const major = tickIndex % 2 === 0;
                    return (
                      <g key={`ruler-y-${tickIndex}`}>
                        <line
                          x1={major ? 8 : 15}
                          y1={y}
                          x2="24"
                          y2={y}
                          stroke="#64748B"
                          strokeWidth="0.7"
                        />
                        {major && (
                          <text
                            x="2"
                            y={y + 8}
                            fontSize="8"
                            fill="#334155"
                          >
                            {tickIndex * 5}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </>
            )}
              <motion.div
                key={side}
                initial={{ rotateY: side === "back" ? -90 : 90, opacity: 0.7 }}
                animate={{ rotateY: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 22 }}
                ref={svgWrapRef}
                className="rounded-xl shadow-2xl border border-slate-300 bg-white shrink-0"
                style={{
                  width: `${scaledWidth}px`,
                  maxWidth: "100%",
                  maxHeight: "100%",
                  position: "relative",
                  aspectRatio:
                    draft.orientation === "vertical" ? "54 / 85.6" : "85.6 / 54",
                }}
              >
              <SVGCardRenderer
                template={draft}
                side={side}
                data={previewData}
                showRawPlaceholders={showRawPlaceholders}
                selectedElementId={selectedElId}
                onSelectElement={setSelectedElId}
                onElementPointerDown={onElementPointerDown}
                onTextDoubleClick={(element) => {
                  setSelectedElId(element.id);
                  setEditingTextId(element.id);
                }}
                onResizePointerDown={onResizePointerDown}
                snapGuides={snapGuides}
                showGrid={showGrid}
                showGuidelines={showGuidelines}
                showAlignmentGuides={showAlignmentGuides}
                className="w-full h-full"
              />
              </motion.div>
          </div>

          {/* Bottom Helper Bar */}
          <div className="w-full pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              CR80:{" "}
              <strong>
                {cardW} × {cardH} mm
              </strong>{" "}
              • Drag white corners to resize
            </span>
            <span>
              Shortcuts: <strong>Ctrl+Z</strong> Undo • <strong>Ctrl+C/V</strong>{" "}
              Copy/Paste • <strong>Ctrl+D</strong> Duplicate •{" "}
              <strong>Del</strong> Delete
            </span>
          </div>
        </Card>

        {/* RIGHT SIMPLE INSPECTOR */}
        <Card
          className={`xl:col-span-3 p-4 space-y-4 overflow-y-auto ${
            isFullscreen
              ? "xl:h-full xl:min-h-0 xl:max-h-full"
              : "max-h-[calc(100vh_-_220px)]"
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {selectedEl ? "Edit Selected Object" : "Card Properties"}
            </h3>
           
          </div>

          {!selectedEl ? (
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Template Name
                </label>
                <input
                  value={draft.name}
                  onChange={(e) =>
                    commitDraft((d) => ({ ...d, name: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div className="rounded-xl bg-brand-50/70 border border-brand-100 p-3 text-[11px] text-brand-900 space-y-1.5">
                <p className="font-bold">How to Design in 3 Easy Steps:</p>
                <p>
                  1. Pick any item from the left{" "}
                  <strong>Add / Fields / Upload</strong> tabs.
                </p>
                <p>
                  2. Click it on the card and drag the{" "}
                  <strong>side and corner handles</strong> to resize.
                </p>
                <p>
                  3. Use the <strong>top handle</strong> to rotate, then click{" "}
                  <strong>Save Design</strong>.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Layer Name
                </label>
                <input
                  value={selectedEl.label}
                  onChange={(e) =>
                    updateElement(selectedEl.id, { label: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              {selectedEl.type === "text" && (
                <>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Text Content (Enter for a new line; supports {"{{student_name}}"})
                    </label>
                    <textarea
                      ref={editingTextId === selectedEl.id ? textInputRef : null}
                      rows={3}
                      value={selectedEl.text || ""}
                      onChange={(e) =>
                        updateElement(selectedEl.id, { text: e.target.value })
                      }
                      onBlur={() => setEditingTextId(null)}
                      className={`${inputClass} min-h-16 resize-y`}
                    />
                  </div>
                </>
              )}

              {/* Quick Swatches */}
              {(selectedEl.type === "text" ||
                isInfoIcon(selectedEl) ||
                ["rect", "circle", "triangle", "star", "line"].includes(
                  selectedEl.type,
                )) && (
                (() => {
                  const { hex: currentColor } = parseColorValue(
                    getElementColorValue(selectedEl),
                  );
                  const currentOpacity = selectedColorOpacity;
                  const pickerColor = pickerDraftColor || currentColor;
                  const applyColor = (value: string, opacity = currentOpacity) =>
                    applySelectedColor(value, opacity);
                  const previewPickerColor = (value: string) => {
                    const hex = normalizeHexColor(value);
                    if (!hex) return;
                    pendingPickerColorRef.current = hex;
                    setPickerDraftColor(hex);
                  };

                  return (
                    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-slate-800">
                          Quick Colors
                        </label>
                        <span className="text-[10px] text-slate-400">
                          Custom Color Studio
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {QUICK_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            title={hex}
                            onClick={() => applyColor(hex)}
                            className="h-7 w-7 rounded-lg border border-slate-300 shadow-sm transition hover:scale-110 hover:ring-2 hover:ring-brand-400"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>

                      {recentColors.length > 0 && (
                        <div className="space-y-2 border-t border-slate-100 pt-3">
                          <p className="text-[11px] font-semibold text-slate-600">
                            Recent Colors · {recentColors.length}/14
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {recentColors.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                title={`Use ${hex}`}
                                aria-label={`Use recently used color ${hex}`}
                                onClick={() => applyColor(hex)}
                                className="h-7 w-7 rounded-lg border border-slate-300 shadow-sm transition hover:scale-110 hover:ring-2 hover:ring-brand-400"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-3">
                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                          <div
                            className="h-7 w-7 shrink-0 rounded-full border border-slate-300"
                            style={{
                              backgroundColor: pickerColor,
                              opacity: currentOpacity,
                            }}
                          />

                          <input
                            type="text"
                            value={hexDraft || currentColor.toUpperCase()}
                            onChange={(e) => {
                              const value = e.target.value.toUpperCase();
                              setHexDraft(value);
                              if (/^#[0-9A-F]{6}$/.test(value)) {
                                applyColor(value);
                              }
                            }}
                            onBlur={() => {
                              const hex = normalizeHexColor(hexDraft);
                              if (hex) {
                                applyColor(hex);
                              } else {
                                setHexDraft(currentColor.toUpperCase());
                              }
                            }}
                            className="min-w-0 flex-1 bg-transparent font-mono text-sm font-semibold text-slate-700 outline-none"
                            placeholder="#FFFFFF"
                            maxLength={7}
                            spellCheck={false}
                          />

                          <span className="shrink-0 text-[10px] font-bold text-green-600">
                            LIVE
                          </span>
                        </div>

                        <div>
                          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-600">
                            <label htmlFor="color-opacity">Color opacity</label>
                            <span className="font-semibold">
                              {Math.round(currentOpacity * 100)}%
                            </span>
                          </div>
                          <input
                            id="color-opacity"
                            aria-label="Color opacity"
                            type="range"
                            min={0}
                            max={1}
                            step={0.01}
                            value={currentOpacity}
                            onChange={(e) =>
                              applyColor(currentColor, Number(e.target.value))
                            }
                            className="w-full accent-brand-600"
                          />
                        </div>

                        {/* <div className="flex justify-center rounded-xl bg-slate-100 p-1"> */}
                          {/* <button
                            type="button"
                            onClick={() => setPickerMode("square")}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                              pickerMode === "square"
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-500 hover:text-slate-800"
                            }`}
                          >
                            ▦ Square Picker
                          </button> */}

                          {/* <button
                            type="button"
                            onClick={() => setPickerMode("wheel")}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                              pickerMode === "wheel"
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-slate-500 hover:text-slate-800"
                            }`}
                          >
                            ◉ Color Wheel
                          </button> */}
                        {/* </div> */}

                        {pickerMode === "square" ? (
                          <div className="flex justify-center rounded-xl border border-slate-100 bg-white p-2">
                            <Sketch
                              color={pickerColor}
                              disableAlpha
                              onChange={(color) =>
                                previewPickerColor(color.hex)
                              }
                              style={{ width: "100%" }}
                            />
                          </div>
                        ) : (
                          <div className="flex w-full flex-col items-center gap-3 overflow-visible rounded-xl border border-slate-100 bg-white p-3">
                            <Wheel
                              color={pickerColor}
                              onChange={(color) =>
                                previewPickerColor(color.hex)
                              }
                              width={200}
                              height={200}
                              className="shrink-0"
                              style={{
                                borderRadius: "50%",
                                boxShadow:
                                  "0 0 0 1px #cbd5e1, 0 8px 18px rgba(15, 23, 42, 0.14)",
                              }}
                            />
                            <p className="text-xs text-slate-500">
                              Select any color from the wheel
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()
              )}

              {/* Border & Corner Radius */}
              {[
                "rect",
                "photo",
                "image",
                "circle",
                "triangle",
                "star",
              ].includes(selectedEl.type) && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500 block">
                      Border
                    </label>
                    <input
                      type="color"
                      value={selectedEl.stroke || "#4338CA"}
                      onChange={(e) =>
                        updateElement(selectedEl.id, { stroke: e.target.value })
                      }
                      className="h-8 w-full rounded-lg border border-slate-200 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">
                      Stroke mm
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={3}
                      value={selectedEl.strokeWidth || 0}
                      onChange={(e) =>
                        updateElement(selectedEl.id, {
                          strokeWidth: Number(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">
                      Radius
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={20}
                      value={selectedEl.borderRadius || 0}
                      onChange={(e) =>
                        updateElement(selectedEl.id, {
                          borderRadius: Number(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {/* Exact Size & Position */}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-600 mb-1.5">
                  Size & Position (mm)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400">Width</label>
                    <input
                      type="number"
                      step="0.5"
                      min={2}
                      value={selectedEl.width}
                      onChange={(e) =>
                        updateElement(selectedEl.id, {
                          width: Number(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400">Height</label>
                    <input
                      type="number"
                      step="0.5"
                      min={1}
                      value={selectedEl.height}
                      onChange={(e) =>
                        updateElement(selectedEl.id, {
                          height: Number(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400">X</label>
                    <input
                      type="number"
                      step="0.5"
                      value={selectedEl.x}
                      onChange={(e) =>
                        updateElement(selectedEl.id, {
                          x: Number(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400">Y</label>
                    <input
                      type="number"
                      step="0.5"
                      value={selectedEl.y}
                      onChange={(e) =>
                        updateElement(selectedEl.id, {
                          y: Number(e.target.value),
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

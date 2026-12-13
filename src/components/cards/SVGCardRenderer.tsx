'use client';

import React from 'react';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import { CardSideDesign, DesignerElement, IDCardTemplate, School, Student } from '@/types';
import { CR80 } from '@/constants';
import { formatDynamicFieldLabels } from '@/constants';

export type ResizeHandleType = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'rotate';

export interface CardRenderData {
  studentName?: string;
  fatherName?: string;
  className?: string;
  section?: string;
  rollNumber?: string;
  admissionNumber?: string;
  dob?: string;
  bloodGroup?: string;
  schoolName?: string;
  schoolAddress?: string;
  mobile?: string;
  session?: string;
  photoUrl?: string;
  schoolLogoText?: string;
  schoolLogoColor?: string;
  schoolLogoUrl?: string;
}

export function buildCardDataFromStudent(
  student?: Partial<Student>,
  school?: Partial<School>
): CardRenderData {
  return {
    studentName: student?.studentName || 'Aarav Mishra',
    fatherName: student?.fatherName || 'Rajesh Mishra',
    className: student?.className || 'Class 8',
    section: student?.section || 'A',
    rollNumber: student?.rollNumber || '01',
    admissionNumber: student?.admissionNumber || 'CMA-26-0101',
    dob: student?.dob || '2013-08-14',
    bloodGroup: student?.bloodGroup || 'B+',
    schoolName: school?.name || 'City Montessori Academy',
    schoolAddress: school?.address || 'Sector 4, Gomti Nagar, Lucknow, UP',
    mobile: student?.mobile || '+91 98390 11223',
    session: student?.academicSession || school?.academicSession || '2026-27',
    photoUrl: student?.photoUrl || '',
    schoolLogoText: school?.logoText || 'CM',
    schoolLogoColor: school?.logoColor || '#4338CA',
    schoolLogoUrl: school?.logoUrl,
  };
}

export function resolveDynamicText(text: string | undefined, data: CardRenderData): string {
  if (!text) return '';
  return text
    .replace(/\{\{student_name\}\}/g, data.studentName || '')
    .replace(/\{\{father_name\}\}/g, data.fatherName || '')
    .replace(/\{\{class\}\}/g, data.className || '')
    .replace(/\{\{section\}\}/g, data.section || '')
    .replace(/\{\{roll_number\}\}/g, data.rollNumber || '')
    .replace(/\{\{admission_number\}\}/g, data.admissionNumber || '')
    .replace(/\{\{dob\}\}/g, data.dob || '')
    .replace(/\{\{blood_group\}\}/g, data.bloodGroup || '')
    .replace(/\{\{school_name\}\}/g, data.schoolName || '')
    .replace(/\{\{school_address\}\}/g, data.schoolAddress || '')
    .replace(/\{\{mobile\}\}/g, data.mobile || '')
    .replace(/\{\{session\}\}/g, data.session || '');
}

function getStarPoints(x: number, y: number, w: number, h: number): string {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rxOuter = w / 2;
  const ryOuter = h / 2;
  const rxInner = w * 0.21;
  const ryInner = h * 0.21;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rx = i % 2 === 0 ? rxOuter : rxInner;
    const ry = i % 2 === 0 ? ryOuter : ryInner;
    pts.push(`${(cx + Math.cos(angle) * rx).toFixed(2)},${(cy + Math.sin(angle) * ry).toFixed(2)}`);
  }
  return pts.join(' ');
}

function VectorQR({ x, y, width, height, seed }: { x: number; y: number; width: number; height: number; seed: string }) {
  const payload = seed.trim() || 'CARDEXA-QR';
  const pathData = React.useMemo(() => {
    try {
      const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
      const size = qr.modules.size;
      const quietModules = 2;
      const total = size + quietModules * 2;
      const cellW = width / total;
      const cellH = height / total;
      const parts: string[] = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (qr.modules.get(r, c)) {
            const mx = (x + (c + quietModules) * cellW).toFixed(3);
            const my = (y + (r + quietModules) * cellH).toFixed(3);
            parts.push(
              `M${mx} ${my}h${cellW.toFixed(3)}v${cellH.toFixed(3)}h-${cellW.toFixed(3)}z`
            );
          }
        }
      }
      return parts.join('');
    } catch {
      return '';
    }
  }, [x, y, width, height, payload]);

  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill="#FFFFFF" stroke="#E2E8F0" strokeWidth={0.25} rx={0.6} />
      {pathData && <path d={pathData} fill="#0F172A" shapeRendering="crispEdges" />}
    </g>
  );
}

function VectorBarcode({ x, y, width, height, code }: { x: number; y: number; width: number; height: number; code: string }) {
  const payload = code.trim() || 'CMA-26-0101';
  const pathData = React.useMemo(() => {
    try {
      const out: { encodings?: { data: string }[] } = {};
      JsBarcode(out, payload, { format: 'CODE128', displayValue: false });
      const bits = out.encodings?.[0]?.data;
      if (!bits) return '';
      const quietModules = 6;
      const totalModules = bits.length + quietModules * 2;
      const modW = width / totalModules;
      const barH = (height * 0.74).toFixed(3);
      const parts: string[] = [];
      let runStart = -1;
      for (let i = 0; i <= bits.length; i++) {
        const isBar = i < bits.length && bits[i] === '1';
        if (isBar && runStart === -1) {
          runStart = i;
        } else if (!isBar && runStart !== -1) {
          const bx = (x + (runStart + quietModules) * modW).toFixed(3);
          const bw = ((i - runStart) * modW).toFixed(3);
          parts.push(`M${bx} ${y.toFixed(3)}h${bw}v${barH}h-${bw}z`);
          runStart = -1;
        }
      }
      return parts.join('');
    } catch {
      return '';
    }
  }, [x, y, width, height, payload]);

  return (
    <g>
      <rect x={x} y={y} width={width} height={height * 0.78} fill="#FFFFFF" />
      {pathData && <path d={pathData} fill="#0F172A" shapeRendering="crispEdges" />}
      <text
        x={x + width / 2}
        y={y + height * 0.97}
        textAnchor="middle"
        fontSize={2.1}
        fontFamily="monospace"
        fill="#334155"
      >
        {payload}
      </text>
    </g>
  );
}

/** Renders a single watermark stamp (either uploaded logo image or crisp school crest emblem) */
function WatermarkStamp({
  cx,
  cy,
  size,
  rotation,
  logoUrl,
  logoText,
  logoColor,
  schoolName,
}: {
  cx: number;
  cy: number;
  size: number;
  rotation: number;
  logoUrl?: string;
  logoText: string;
  logoColor: string;
  schoolName: string;
}) {
  return (
    <g transform={`rotate(${rotation} ${cx} ${cy})`}>
      {logoUrl ? (
        <image
          href={logoUrl}
          x={cx - size / 2}
          y={cy - size / 2}
          width={size}
          height={size}
          preserveAspectRatio="xMidYMid meet"
        />
      ) : (
        <g>
          <circle
            cx={cx}
            cy={cy}
            r={size * 0.48}
            fill="none"
            stroke={logoColor}
            strokeWidth={size * 0.04}
          />
          <circle
            cx={cx}
            cy={cy}
            r={size * 0.4}
            fill="none"
            stroke={logoColor}
            strokeWidth={size * 0.018}
            strokeDasharray="1.2 0.8"
          />
          <text
            x={cx}
            y={cy + size * 0.12}
            textAnchor="middle"
            fontSize={size * 0.34}
            fontWeight={800}
            fontFamily="Inter, Arial, sans-serif"
            fill={logoColor}
          >
            {logoText}
          </text>
          <text
            x={cx}
            y={cy + size * 0.62}
            textAnchor="middle"
            fontSize={Math.max(1.8, size * 0.085)}
            fontWeight={700}
            letterSpacing="0.3"
            fontFamily="Inter, Arial, sans-serif"
            fill={logoColor}
          >
            {schoolName.toUpperCase().slice(0, 26)}
          </text>
        </g>
      )}
    </g>
  );
}

export interface SVGCardRendererProps {
  template: IDCardTemplate;
  side?: 'front' | 'back';
  data?: CardRenderData;
  showRawPlaceholders?: boolean;
  selectedElementId?: string | null;
  selectedElementIds?: string[];
  selectionMarquee?: { x: number; y: number; width: number; height: number } | null;
  onSelectElement?: (id: string | null, additive?: boolean) => void;
  onCanvasPointerDown?: (e: React.PointerEvent<SVGSVGElement>) => void;
  onElementPointerDown?: (e: React.PointerEvent<SVGGElement>, el: DesignerElement) => void;
  onResizePointerDown?: (
    e: React.PointerEvent<SVGElement>,
    el: DesignerElement,
    handle: ResizeHandleType
  ) => void;
  onUpdateText?: (id: string, text: string) => void;
  snapGuides?: { x?: number | null; y?: number | null };
  showGrid?: boolean;
  showSafeArea?: boolean;
  showAlignmentGuides?: boolean;
  selectionHandleScale?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const SVGCardRenderer = React.memo(function SVGCardRenderer({
  template,
  side = 'front',
  data,
  showRawPlaceholders = false,
  selectedElementId,
  selectedElementIds,
  selectionMarquee,
  onSelectElement,
  onCanvasPointerDown,
  onElementPointerDown,
  onResizePointerDown,
  onUpdateText,
  snapGuides,
  showGrid = false,
  showSafeArea = false,
  showAlignmentGuides = false,
  selectionHandleScale = 1,
  className,
  style,
}: SVGCardRendererProps) {
  const [editingTextId, setEditingTextId] = React.useState<string | null>(null);
  const [inlineTextValue, setInlineTextValue] = React.useState('');
  const textEditorRef = React.useRef<HTMLInputElement | null>(null);
  const cancelInlineTextEditRef = React.useRef(false);

  React.useEffect(() => {
    if (editingTextId) {
      textEditorRef.current?.focus();
      textEditorRef.current?.select();
    }
  }, [editingTextId]);

  const isVertical = template.orientation === 'vertical';
  const cardW = isVertical ? CR80.VERTICAL_WIDTH_MM : CR80.HORIZONTAL_WIDTH_MM;
  const cardH = isVertical ? CR80.VERTICAL_HEIGHT_MM : CR80.HORIZONTAL_HEIGHT_MM;
  const sideDesign: CardSideDesign = side === 'front' ? template.front : template.back;
  const resolvedData = data || buildCardDataFromStudent();
  const clipUid = `clip-${template.id}-${side}-${(resolvedData.admissionNumber || 'sample').replace(/[^a-zA-Z0-9]/g, '')}`;
  const gradId = `bg-grad-${template.id}-${side}`;

  const wm = sideDesign.watermark;
  const wmLogoUrl = wm?.customLogoUrl || resolvedData.schoolLogoUrl;
  const grad = sideDesign.backgroundGradient;
  const gradientStops =
    grad?.stops && grad.stops.length >= 2
      ? grad.stops
      : grad
        ? [grad.from, grad.to]
        : [];

  const selectedIds = selectedElementIds || (selectedElementId ? [selectedElementId] : []);
  const selectedElements = sideDesign.elements.filter(
    (element) => element.visible && selectedIds.includes(element.id)
  );
  const selectedEl = selectedElementId
    ? sideDesign.elements.find((e) => e.id === selectedElementId && e.visible)
    : undefined;

  const renderElement = (el: DesignerElement) => {
    if (!el.visible) return null;
    const transform = el.rotation
      ? `rotate(${el.rotation} ${el.x + el.width / 2} ${el.y + el.height / 2})`
      : undefined;
    const displayText =
      el.type === 'text'
        ? showRawPlaceholders
          ? formatDynamicFieldLabels(el.text)
          : resolveDynamicText(el.text, resolvedData)
        : '';

    let content: React.ReactNode = null;
    const weightMap = {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    };

    if (el.type === 'rect') {
      content = (
        <rect
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          rx={el.borderRadius || 0}
          fill={el.fill || '#4338CA'}
          stroke={el.stroke || 'none'}
          strokeWidth={el.strokeWidth || 0}
          opacity={el.opacity ?? 1}
        />
      );
    } else if (el.type === 'circle') {
      content = (
        <ellipse
          cx={el.x + el.width / 2}
          cy={el.y + el.height / 2}
          rx={Math.max(0.5, el.width / 2)}
          ry={Math.max(0.5, el.height / 2)}
          fill={el.fill || '#7C3AED'}
          stroke={el.stroke || 'none'}
          strokeWidth={el.strokeWidth || 0}
          opacity={el.opacity ?? 1}
        />
      );
    } else if (el.type === 'triangle') {
      const pts = `${el.x + el.width / 2},${el.y} ${el.x + el.width},${el.y + el.height} ${el.x},${el.y + el.height}`;
      content = (
        <polygon
          points={pts}
          fill={el.fill || '#6366F1'}
          stroke={el.stroke || 'none'}
          strokeWidth={el.strokeWidth || 0}
          opacity={el.opacity ?? 1}
        />
      );
    } else if (el.type === 'star') {
      content = (
        <polygon
          points={getStarPoints(el.x, el.y, el.width, el.height)}
          fill={el.fill || '#F59E0B'}
          stroke={el.stroke || 'none'}
          strokeWidth={el.strokeWidth || 0}
          opacity={el.opacity ?? 1}
        />
      );
    } else if (el.type === 'line') {
      content = (
        <g>
          {/* Invisible thicker hit area so lines are easy to click & drag */}
          <rect x={el.x} y={el.y - 1} width={el.width} height={Math.max(el.height, 2.5)} fill="transparent" />
          <line
            x1={el.x}
            y1={el.y + el.height / 2}
            x2={el.x + el.width}
            y2={el.y + el.height / 2}
            stroke={el.stroke || el.fill || '#CBD5E1'}
            strokeWidth={el.strokeWidth || 0.6}
            opacity={el.opacity ?? 1}
          />
        </g>
      );
    } else if (el.type === 'svg' || el.type === 'image') {
      const imgClipId = `${clipUid}-img-${el.id}`;
      content = el.imageUrl ? (
        <g>
          {el.borderRadius ? (
            <defs>
              <clipPath id={imgClipId}>
                <rect x={el.x} y={el.y} width={el.width} height={el.height} rx={el.borderRadius} />
              </clipPath>
            </defs>
          ) : null}
          <image
            href={el.imageUrl}
            x={el.x}
            y={el.y}
            width={el.width}
            height={el.height}
            preserveAspectRatio={el.type === 'image' ? 'xMidYMid slice' : 'xMidYMid meet'}
            clipPath={el.borderRadius ? `url(#${imgClipId})` : undefined}
            opacity={el.opacity ?? 1}
          />
          {el.strokeWidth && el.strokeWidth > 0 ? (
            <rect
              x={el.x}
              y={el.y}
              width={el.width}
              height={el.height}
              rx={el.borderRadius || 0}
              fill="none"
              stroke={el.stroke || '#4338CA'}
              strokeWidth={el.strokeWidth}
            />
          ) : null}
        </g>
      ) : (
        <rect
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          fill="#EEF2FF"
          stroke="#6366F1"
          strokeWidth={0.4}
          strokeDasharray="1 1"
          rx={1}
        />
      );
    } else if (el.type === 'text') {
      const anchor =
        el.align === 'center' ? 'middle' : el.align === 'right' ? 'end' : 'start';
      const textX =
        el.align === 'center'
          ? el.x + el.width / 2
          : el.align === 'right'
          ? el.x + el.width
          : el.x;
      const isEditingText = editingTextId === el.id;
      content = (
        <g>
          {/* Transparent hit box so text is super easy to click anywhere inside its bounds */}
          <rect x={el.x} y={el.y} width={el.width} height={el.height} fill="transparent" />
          {!isEditingText && (
            <text
              x={textX}
              y={el.y + (el.fontSize || 3.2)}
              textAnchor={anchor}
              fontFamily={el.fontFamily || 'Inter, Arial, sans-serif'}
              fontSize={el.fontSize || 3.2}
              fontWeight={weightMap[el.fontWeight || 'normal']}
              fontStyle={el.fontStyle || 'normal'}
              letterSpacing={el.letterSpacing || 0}
              style={{ textTransform: el.textTransform || 'none' }}
              fill={el.color || '#0F172A'}
              opacity={el.opacity ?? 1}
            >
              {displayText}
            </text>
          )}
        </g>
      );
    } else if (el.type === 'photo') {
      const photoClipId = `${clipUid}-${el.id}`;
      content = (
        <g>
          <defs>
            <clipPath id={photoClipId}>
              <rect
                x={el.x}
                y={el.y}
                width={el.width}
                height={el.height}
                rx={el.borderRadius || 1.5}
              />
            </clipPath>
          </defs>
          <rect
            x={el.x}
            y={el.y}
            width={el.width}
            height={el.height}
            rx={el.borderRadius || 1.5}
            fill="#E2E8F0"
          />
          {resolvedData.photoUrl ? (
            <image
              href={resolvedData.photoUrl}
              x={el.x}
              y={el.y}
              width={el.width}
              height={el.height}
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${photoClipId})`}
            />
          ) : (
            <text
              x={el.x + el.width / 2}
              y={el.y + el.height / 2 + 1}
              textAnchor="middle"
              fontSize={2.4}
              fill="#64748B"
            >
              PHOTO
            </text>
          )}
          <rect
            x={el.x}
            y={el.y}
            width={el.width}
            height={el.height}
            rx={el.borderRadius || 1.5}
            fill="none"
            stroke={el.stroke || '#4338CA'}
            strokeWidth={el.strokeWidth || 0.45}
          />
        </g>
      );
    } else if (el.type === 'logo') {
      content = resolvedData.schoolLogoUrl ? (
        <image
          href={resolvedData.schoolLogoUrl}
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          preserveAspectRatio="xMidYMid meet"
        />
      ) : (
        <g>
          <rect
            x={el.x}
            y={el.y}
            width={el.width}
            height={el.height}
            rx={el.width * 0.22}
            fill="#FFFFFF"
            fillOpacity={0.95}
          />
          <text
            x={el.x + el.width / 2}
            y={el.y + el.height * 0.67}
            textAnchor="middle"
            fontSize={el.height * 0.44}
            fontWeight={700}
            fontFamily="Inter, Arial, sans-serif"
            fill={resolvedData.schoolLogoColor || '#4338CA'}
          >
            {resolvedData.schoolLogoText || 'SC'}
          </text>
        </g>
      );
    } else if (el.type === 'qr') {
      content = (
        <VectorQR
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          seed={resolvedData.admissionNumber || 'CARDEXA-QR'}
        />
      );
    } else if (el.type === 'barcode') {
      content = (
        <VectorBarcode
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          code={resolvedData.admissionNumber || 'CMA-26-0101'}
        />
      );
    }

    return (
      <g
        key={el.id}
        transform={transform}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          if (onElementPointerDown) {
            e.stopPropagation();
            onElementPointerDown(e, el);
          } else if (onSelectElement) {
            e.stopPropagation();
            onSelectElement(el.id);
          }
        }}
        onDoubleClick={(e) => {
          if (
            el.type !== 'text' ||
            el.locked ||
            !onUpdateText ||
            editingTextId === el.id
          )
            return;
          e.stopPropagation();
          e.preventDefault();
          cancelInlineTextEditRef.current = false;
          setInlineTextValue(displayText);
          setEditingTextId(el.id);
        }}
        style={{
          cursor: onElementPointerDown && !el.locked ? 'move' : onSelectElement ? 'pointer' : 'default',
        }}
      >
        {content}
        {el.type === 'text' && editingTextId === el.id && (
          <foreignObject
            x={el.x}
            y={el.y}
            width={el.width}
            height={Math.max(el.height, (el.fontSize || 3.2) * 1.4)}
          >
            <input
              ref={textEditorRef}
              autoFocus
              type="text"
              value={inlineTextValue}
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) => setInlineTextValue(e.target.value)}
              onBlur={() => {
                if (
                  !cancelInlineTextEditRef.current &&
                  inlineTextValue !== displayText
                ) {
                  onUpdateText?.(el.id, inlineTextValue);
                }
                cancelInlineTextEditRef.current = false;
                setEditingTextId(null);
              }}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.currentTarget.blur();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  cancelInlineTextEditRef.current = true;
                  e.currentTarget.blur();
                }
              }}
              style={{
                width: '100%',
                height: '100%',
                boxSizing: 'border-box',
                padding: 0,
                border: 'none',
                borderRadius: 0,
                outline: 'none',
                background: 'transparent',
                caretColor: '#4F46E5',
                cursor: 'text',
                userSelect: 'text',
                color: el.color || '#0F172A',
                fontFamily: el.fontFamily || 'Inter, Arial, sans-serif',
                fontSize: `${el.fontSize || 3.2}px`,
                fontStyle: el.fontStyle || 'normal',
                fontWeight: weightMap[el.fontWeight || 'normal'],
                textTransform: el.textTransform || 'none',
                letterSpacing: `${el.letterSpacing || 0}px`,
                textAlign: el.align || 'left',
              }}
            />
          </foreignObject>
        )}
      </g>
    );
  };

  /** Renders interactive Canva-style 8-direction Resize Handles + Rotation Handle above all layers */
  const renderSelectionOverlay = (el: DesignerElement) => {
    const handleScale = selectionHandleScale;
    const pad = 0.45;
    const x1 = el.x - pad;
    const y1 = el.y - pad;
    const w = el.width + pad * 2;
    const h = el.height + pad * 2;
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    const transform = el.rotation ? `rotate(${el.rotation} ${cx} ${cy})` : undefined;

    const corners: { id: ResizeHandleType; x: number; y: number; cursor: string }[] = [
      { id: 'nw', x: x1, y: y1, cursor: 'nwse-resize' },
      { id: 'ne', x: x1 + w, y: y1, cursor: 'nesw-resize' },
      { id: 'se', x: x1 + w, y: y1 + h, cursor: 'nwse-resize' },
      { id: 'sw', x: x1, y: y1 + h, cursor: 'nesw-resize' },
    ];

    const edges: { id: ResizeHandleType; x: number; y: number; rw: number; rh: number; cursor: string }[] = [
      { id: 'n', x: cx - 1.8, y: y1 - 0.55, rw: 3.6, rh: 1.1, cursor: 'ns-resize' },
      { id: 's', x: cx - 1.8, y: y1 + h - 0.55, rw: 3.6, rh: 1.1, cursor: 'ns-resize' },
      { id: 'w', x: x1 - 0.55, y: cy - 1.8, rw: 1.1, rh: 3.6, cursor: 'ew-resize' },
      { id: 'e', x: x1 + w - 0.55, y: cy - 1.8, rw: 1.1, rh: 3.6, cursor: 'ew-resize' },
    ];

    const rotY = y1 - 4.2 * handleScale;

    return (
      <g transform={transform}>
        {/* Bounding Box */}
        <rect
          x={x1}
          y={y1}
          width={w}
          height={h}
          fill="none"
          stroke={el.locked ? '#F59E0B' : '#4F46E5'}
          strokeWidth={0.2}
          strokeDasharray={el.locked ? '1.2 0.8' : undefined}
          pointerEvents="none"
        />

        {/* Interactive Resize & Rotate Handles (when unlocked & handler provided) */}
        {!el.locked && onResizePointerDown && (
          <>
            {/* Rotation Stem + Knob */}
            <line
              x1={cx}
              y1={y1}
              x2={cx}
              y2={rotY + 1.1 * handleScale}
              stroke="#4F46E5"
              strokeWidth={0.2 * handleScale}
              pointerEvents="none"
            />
            <g
              style={{ cursor: 'grab' }}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.stopPropagation();
                onResizePointerDown(e, el, 'rotate');
              }}
            >
              <circle
                cx={cx}
                cy={rotY}
                r={2.3 * handleScale}
                fill="transparent"
              />
              <circle
                cx={cx}
                cy={rotY}
                r={1.25 * handleScale}
                fill="#FFFFFF"
                stroke="#4F46E5"
                strokeWidth={0.25 * handleScale}
              />
              <circle
                cx={cx}
                cy={rotY}
                r={0.38 * handleScale}
                fill="#4F46E5"
              />
            </g>

            {/* 4 Side Edge Resize Pills (stretch W or H directly) */}
            {edges.map((edge) => {
              const width = edge.rw * handleScale;
              const height = edge.rh * handleScale;
              const x = edge.x + edge.rw / 2 - width / 2;
              const y = edge.y + edge.rh / 2 - height / 2;

              return (
                <g
                  key={edge.id}
                  style={{ cursor: edge.cursor }}
                  onPointerDown={(e) => {
                    if (e.button !== 0) return;
                    e.stopPropagation();
                    onResizePointerDown(e, el, edge.id);
                  }}
                >
                  <rect
                    x={x - handleScale}
                    y={y - handleScale}
                    width={width + 2 * handleScale}
                    height={height + 2 * handleScale}
                    fill="transparent"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    rx={0.55 * handleScale}
                    fill="#FFFFFF"
                    stroke="#4F46E5"
                    strokeWidth={0.2 * handleScale}
                  />
                </g>
              );
            })}

            {/* 4 Corner Resize Circles (diagonal resize) */}
            {corners.map((corner) => (
              <g
                key={corner.id}
                style={{ cursor: corner.cursor }}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  e.stopPropagation();
                  onResizePointerDown(e, el, corner.id);
                }}
              >
                <circle
                  cx={corner.x}
                  cy={corner.y}
                  r={2.4 * handleScale}
                  fill="transparent"
                />
                <circle
                  cx={corner.x}
                  cy={corner.y}
                  r={1.15 * handleScale}
                  fill="#FFFFFF"
                  stroke="#4F46E5"
                  strokeWidth={0.25 * handleScale}
                />
              </g>
            ))}
          </>
        )}

      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${cardW} ${cardH}`}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ ...style, overflow: onResizePointerDown ? 'visible' : 'hidden' }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        if (onCanvasPointerDown) {
          onCanvasPointerDown(e);
        } else {
          onSelectElement?.(null);
        }
      }}
    >
      <defs>
        <clipPath id={`${clipUid}-card-bounds`}>
          <rect x={0} y={0} width={cardW} height={cardH} rx={0} />
        </clipPath>
        {grad?.enabled && (
          <linearGradient
            id={gradId}
            gradientTransform={`rotate(${grad.angle ?? 135} 0.5 0.5)`}
          >
            {gradientStops.map((color, index) => (
              <stop
                key={`${color}-${index}`}
                offset={`${(index / (gradientStops.length - 1)) * 100}%`}
                stopColor={color}
              />
            ))}
          </linearGradient>
        )}
      </defs>

      {/* Clipped Card Content */}
      <g clipPath={`url(#${clipUid}-card-bounds)`}>
        <rect
          x={0}
          y={0}
          width={cardW}
          height={cardH}
          fill={grad?.enabled ? `url(#${gradId})` : sideDesign.backgroundColor || '#FFFFFF'}
        />

        {sideDesign.backgroundImage && (
          <image
            href={sideDesign.backgroundImage}
            x={0}
            y={0}
            width={cardW}
            height={cardH}
            preserveAspectRatio="xMidYMid slice"
            opacity={1}
          />
        )}

        {showGrid && (
          <g data-editor-only="true" pointerEvents="none" opacity={0.3}>
            {Array.from({ length: Math.floor(cardW / 5) }).map((_, i) => (
              <line
                key={`gx-${i}`}
                x1={(i + 1) * 5}
                y1={0}
                x2={(i + 1) * 5}
                y2={cardH}
                stroke="#6366F1"
                strokeWidth={0.15}
              />
            ))}
            {Array.from({ length: Math.floor(cardH / 5) }).map((_, i) => (
              <line
                key={`gy-${i}`}
                x1={0}
                y1={(i + 1) * 5}
                x2={cardW}
                y2={(i + 1) * 5}
                stroke="#6366F1"
                strokeWidth={0.15}
              />
            ))}
          </g>
        )}

        {/* School Logo Background Watermark Layer */}
        {wm?.enabled && (
          <g pointerEvents="none" opacity={wm.opacity ?? 0.08}>
            {wm.tiled ? (
              [0.22, 0.5, 0.78].map((rx) =>
                [0.25, 0.72].map((ry) => (
                  <WatermarkStamp
                    key={`${rx}-${ry}`}
                    cx={cardW * rx}
                    cy={cardH * ry}
                    size={15 * (wm.scale || 1)}
                    rotation={wm.rotation ?? -20}
                    logoUrl={wmLogoUrl}
                    logoText={resolvedData.schoolLogoText || 'SC'}
                    logoColor={resolvedData.schoolLogoColor || '#4338CA'}
                    schoolName={resolvedData.schoolName || 'SCHOOL'}
                  />
                ))
              )
            ) : (
              <WatermarkStamp
                cx={cardW / 2}
                cy={cardH * 0.56}
                size={Math.min(cardW, cardH) * 0.56 * (wm.scale || 1)}
                rotation={wm.rotation ?? -15}
                logoUrl={wmLogoUrl}
                logoText={resolvedData.schoolLogoText || 'SC'}
                logoColor={resolvedData.schoolLogoColor || '#4338CA'}
                schoolName={resolvedData.schoolName || 'SCHOOL'}
              />
            )}
          </g>
        )}

        {sideDesign.elements.map(renderElement)}

        {showSafeArea && (
          <rect
            data-editor-only="true"
            pointerEvents="none"
            x={2}
            y={2}
            width={cardW - 4}
            height={cardH - 4}
            fill="none"
            stroke="#0EA5E9"
            strokeWidth={0.1}
            strokeDasharray="1.5 1"
            opacity={0.7}
          />
        )}

        {showAlignmentGuides && (
          <g
            data-editor-only="true"
            pointerEvents="none"
            stroke="#EC4899"
            strokeWidth={0.2}
            strokeDasharray="1 1"
            opacity={0.65}
          >
            <line x1={cardW / 2} y1={0} x2={cardW / 2} y2={cardH} />
            <line x1={0} y1={cardH / 2} x2={cardW} y2={cardH / 2} />
          </g>
        )}

        {/* Smart Center / Edge Snap Alignment Guides */}
        {snapGuides?.x !== null &&
          snapGuides?.x !== undefined && (
          <line
            data-editor-only="true"
            x1={snapGuides.x}
            y1={0}
            x2={snapGuides.x}
            y2={cardH}
            stroke="#EC4899"
            strokeWidth={0.175}
            strokeDasharray="1.2 0.8"
            pointerEvents="none"
          />
        )}
        {snapGuides?.y !== null &&
          snapGuides?.y !== undefined && (
          <line
            data-editor-only="true"
            x1={0}
            y1={snapGuides.y}
            x2={cardW}
            y2={snapGuides.y}
            stroke="#EC4899"
            strokeWidth={0.175}
            strokeDasharray="1.2 0.8"
            pointerEvents="none"
          />
        )}
      </g>

      {/* Selection Handles rendered UNCLIPPED so corner/rotate handles never get cut off at card edges */}
      {selectedElements
        .filter((element) => element.id !== selectedEl?.id)
        .map((element) => (
          <g
            key={`selection-outline-${element.id}`}
            data-editor-only="true"
            transform={
              element.rotation
                ? `rotate(${element.rotation} ${element.x + element.width / 2} ${element.y + element.height / 2})`
                : undefined
            }
            pointerEvents="none"
          >
            <rect
              x={element.x - 0.45}
              y={element.y - 0.45}
              width={element.width + 0.9}
              height={element.height + 0.9}
              fill="none"
              stroke="#0EA5E9"
              strokeWidth={0.2}
              strokeDasharray="1 0.6"
            />
          </g>
        ))}
      {selectedEl && (
        <g data-editor-only="true">{renderSelectionOverlay(selectedEl)}</g>
      )}
      {selectionMarquee && (
        <rect
          data-editor-only="true"
          x={selectionMarquee.x}
          y={selectionMarquee.y}
          width={selectionMarquee.width}
          height={selectionMarquee.height}
          fill="#3B82F6"
          fillOpacity={0.12}
          stroke="#2563EB"
          strokeWidth={0.2}
          strokeDasharray="1 0.6"
          pointerEvents="none"
        />
      )}
    </svg>
  );
});

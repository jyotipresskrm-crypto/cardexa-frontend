import type { DesignerElementType } from "@/types";
import type { ResizeHandleType } from "@/components/cards/SVGCardRenderer";

// Shared UI and pointer-action types used by the designer implementation.
export type LeftToolTab =
  | "add"
  | "fields"
  | "themes"
  | "upload"
  | "watermark"
  | "layers";

export type PointerAction =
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

export interface IDCardDesignerProps {
  initialTemplateId?: string;
  lockedSchoolId?: string;
}


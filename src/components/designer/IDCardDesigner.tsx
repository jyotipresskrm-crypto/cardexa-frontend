"use client";

import { IDCardDesigner as IDCardDesignerContent } from "./IDCardDesignerContent";
import type { IDCardDesignerProps } from "./designerTypes";

/** Public entry point for the modular ID card designer implementation. */
export function IDCardDesigner(props: IDCardDesignerProps) {
  return <IDCardDesignerContent {...props} />;
}

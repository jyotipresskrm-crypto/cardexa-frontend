declare module 'jsbarcode' {
  interface JsBarcodeEncoding {
    data: string;
    text?: string;
  }

  interface JsBarcodeTargetObject {
    encodings?: JsBarcodeEncoding[];
  }

  interface JsBarcodeOptions {
    format?: string;
    displayValue?: boolean;
    width?: number;
    height?: number;
    margin?: number;
  }

  function JsBarcode(
    element: SVGElement | HTMLCanvasElement | JsBarcodeTargetObject | string,
    text: string,
    options?: JsBarcodeOptions
  ): void;

  export default JsBarcode;
}

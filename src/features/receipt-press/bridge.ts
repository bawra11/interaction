/** The Android app adds `ReceiptPrinter` to the page, and answers by calling the two functions below. */
declare global {
  interface Window {
    ReceiptPrinter?: { print(base64: string, address: string): void; find(): void };
    receiptPrinted?: (ok: boolean, message: string) => void;
    receiptFound?: (addresses: string) => void;
  }
}

export function device(): "app" | "iphone" | "android" | "laptop" {
  if (window.ReceiptPrinter) return "app";
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "iphone";
  return /Android/.test(ua) ? "android" : "laptop";
}

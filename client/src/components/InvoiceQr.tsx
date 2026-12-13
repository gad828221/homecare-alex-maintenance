import { useMemo } from "react";
import { qrMatrix, qrSvgPath } from "../lib/qr";

/**
 * كود QR لرابط الفاتورة — يُرسم محليًا داخل المتصفح بدون أي طلب شبكة.
 * مخفي في الطباعة حتى لا يتغير شكل الـPDF.
 */
export default function InvoiceQr({ value, className = "" }: { value: string; className?: string }) {
  const { path, size } = useMemo(() => {
    const matrix = qrMatrix(value);
    return { path: qrSvgPath(matrix, 4), size: matrix.size + 8 };
  }, [value]);

  return (
    <div className={`flex flex-col items-center gap-2 print:hidden ${className}`}>
      <div className="rounded-2xl border-2 border-[#e6d7bd] bg-white p-2.5 shadow-sm">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-36 w-36 sm:h-40 sm:w-40"
          role="img"
          aria-label="كود QR لفتح الفاتورة"
          shapeRendering="crispEdges"
        >
          <rect width={size} height={size} fill="#ffffff" />
          <path d={path} fill="#17130e" />
        </svg>
      </div>
      <p className="text-center text-[11.5px] font-bold text-[#5c4a33]">امسح الكود تفتح الفاتورة</p>
    </div>
  );
}

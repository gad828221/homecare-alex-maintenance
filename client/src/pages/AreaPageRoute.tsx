import AreaPage from "./AreaPage";
import { areaPages } from "./areaPagesData";

export default function AreaPageRoute({ slug }: { slug?: string }) {
  const key = slug || (typeof window === "undefined" ? "" : window.location.pathname.replace(/^\//, "").replace(/\/$/, ""));
  const data = areaPages.find((page) => page.slug === key);
  if (!data) return null;
  return <AreaPage data={data} />;
}

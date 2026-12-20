import { renderSitePage } from "@/lib/site-page";

export const instant = false;

export default async function SectionRoute({ params }) {
  const { slug } = await params;
  return renderSitePage(slug);
}

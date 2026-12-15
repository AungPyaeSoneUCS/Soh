import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { addPage, deletePage, getPages, updatePage } from "@/lib/db";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ ok: true, pages: await getPages() });
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  try {
  const body = await request.json();
  const action = body?.action;

  if (action === "add") {
    const slug = String(body.page?.slug || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
    const title = String(body.page?.title || slug || "New Page").trim();
    if (!slug) return NextResponse.json({ ok: false, error: "Slug required" }, { status: 400 });
    const page = await addPage({ slug, title, visible: 1, sort_order: Number(body.page?.sort_order) || 0 });
    return NextResponse.json({ ok: true, page, pages: await getPages() });
  }
  if (action === "delete") {
    await deletePage(Number(body.id));
    return NextResponse.json({ ok: true, pages: await getPages() });
  }

  const pages = Array.isArray(body?.pages) ? body.pages : [];
  for (const p of pages) {
    if (!p?.id) continue;
    await updatePage(Number(p.id), {
      title: p.title,
      visible: p.visible ? 1 : 0,
      sort_order: Number(p.sort_order) || 0,
    });
  }
  return NextResponse.json({ ok: true, pages: await getPages() });
  } catch (e) {
    return NextResponse.json({ ok: false, error: "Cannot save on this deployment. SQLite storage is not persistent on Vercel. Use a hosted DB for persistent admin changes." }, { status: 500 });
  }
}

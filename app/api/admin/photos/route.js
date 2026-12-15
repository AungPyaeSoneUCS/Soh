import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { addPhoto, deletePhoto, getPhotoCategories, getPhotos, updatePhoto } from "@/lib/db";

export async function GET(request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || null;
  const photos = await getPhotos({ includeHidden: true, category: category || null });
  const categories = await getPhotoCategories(true);
  return NextResponse.json({ ok: true, photos, categories });
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  try {
  const body = await request.json();
  const action = body?.action;

  if (action === "add") {
    const photo = await addPhoto(body.photo || {});
    return NextResponse.json({ ok: true, photo });
  }
  if (action === "update") {
    const photo = await updatePhoto(Number(body.id), body.fields || {});
    return NextResponse.json({ ok: true, photo });
  }
  if (action === "delete") {
    await deletePhoto(Number(body.id));
    return NextResponse.json({ ok: true });
  }
  if (action === "bulk") {
    const items = Array.isArray(body.items) ? body.items : [];
    for (const item of items) await updatePhoto(Number(item.id), item.fields || {});
    return NextResponse.json({ ok: true, photos: await getPhotos({ includeHidden: true }) });
  }

  return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: "Cannot save on this deployment. SQLite storage is not persistent on Vercel. Use a hosted DB for persistent admin changes." }, { status: 500 });
  }
}


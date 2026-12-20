import { NextResponse } from "next/server";
import { addGardenPlant, clearGardenPlants, getGardenPlants, isSupabaseEnabled } from "@/lib/db";

const ALLOWED_FLOWERS = new Set(["🌹", "🌷", "🌸", "💐"]);
const MAX_PLANTS = 500;

function databaseFailure(error, action) {
  const code = String(error?.code || "");
  const detail = String(error?.message || "");

  if (process.env.VERCEL && !isSupabaseEnabled()) {
    return "Persistent garden storage is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY as server-side environment variables, then redeploy.";
  }
  if (["42P01", "PGRST205"].includes(code) || /garden_plants.*(not exist|not found)|schema cache/i.test(detail)) {
    return "The garden table is missing. Run supabase/migration-5-garden.sql in your Supabase SQL Editor, then try again.";
  }
  if (["42501", "PGRST301"].includes(code) || /row-level security|permission denied|not allowed/i.test(detail)) {
    return "Supabase denied access to the garden table. Check its permissions and keep SUPABASE_SERVICE_ROLE_KEY server-side (never use a NEXT_PUBLIC_ variable for it).";
  }
  if (/fetch failed|enotfound|econn|timeout/i.test(detail)) {
    return "Could not reach Supabase. Check the server-side Supabase URL and network settings.";
  }
  console.warn(`Garden database ${action} failed${code ? ` (${code})` : ""}:`, error);
  return `Could not ${action} the rose garden. Check the server logs${code ? ` (database code ${code})` : ""}.`;
}

export async function GET() {
  try {
    const plants = await getGardenPlants();
    return NextResponse.json({ ok: true, plants });
  } catch (error) {
    return NextResponse.json({ ok: false, error: databaseFailure(error, "load") }, { status: 503 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const plant = body?.plant || {};
    const x = Number(plant.x);
    const y = Number(plant.y);
    const size = Number(plant.size);
    const flower = String(plant.flower || "");

    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 100 || y < 0 || y > 100) {
      return NextResponse.json({ ok: false, error: "Flower coordinates must be between 0 and 100." }, { status: 400 });
    }
    if (!Number.isFinite(size) || size < 18 || size > 44 || !ALLOWED_FLOWERS.has(flower)) {
      return NextResponse.json({ ok: false, error: "Invalid flower details." }, { status: 400 });
    }

    const plants = await getGardenPlants();
    if (plants.length >= MAX_PLANTS) {
      return NextResponse.json({ ok: false, error: "This garden is full. Start a fresh garden to plant more." }, { status: 409 });
    }
    const savedPlant = await addGardenPlant({ x, y, flower, size });
    return NextResponse.json({ ok: true, plant: savedPlant }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ ok: false, error: databaseFailure(error, "save") }, { status: 503 });
  }
}

export async function DELETE() {
  try {
    await clearGardenPlants();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: false, error: databaseFailure(error, "reset") }, { status: 503 });
  }
}

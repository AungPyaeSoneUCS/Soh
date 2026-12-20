import { NextResponse } from "next/server";
import { addGardenPlant, clearGardenPlants, getGardenPlants } from "@/lib/db";

const ALLOWED_FLOWERS = new Set(["🌹", "🌷", "🌸", "💐"]);
const MAX_PLANTS = 500;

export async function GET() {
  try {
    const plants = await getGardenPlants();
    return NextResponse.json({ ok: true, plants });
  } catch (error) {
    console.warn("Could not load the saved rose garden:", error);
    return NextResponse.json({ ok: false, error: "The garden database is not configured yet." }, { status: 503 });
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
    console.warn("Could not save a rose in the garden:", error);
    return NextResponse.json({ ok: false, error: "The rose could not be saved. Check the database setup and try again." }, { status: 503 });
  }
}

export async function DELETE() {
  try {
    await clearGardenPlants();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.warn("Could not clear the saved rose garden:", error);
    return NextResponse.json({ ok: false, error: "The garden could not be reset." }, { status: 503 });
  }
}

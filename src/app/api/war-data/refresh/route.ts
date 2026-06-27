import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ error: "Live refresh is disabled. Future imports should use offline vetted adapters." }, { status: 405 });
}

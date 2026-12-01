import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Registration now starts by requesting a temporary password at /register." },
    { status: 410 }
  );
}

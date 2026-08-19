import { NextResponse } from "next/server";

export async function POST(request) {
  const body = await request.json();
  const action = body?.action;

  if (!["water", "stop", "toggle-auto"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const result = {
    ok: true,
    action,
    message:
      action === "water"
        ? "Irrigation started for the selected field."
        : action === "stop"
        ? "Irrigation stopped."
        : "Automatic irrigation mode updated.",
    timestamp: new Date().toISOString()
  };

  return NextResponse.json(result);
}

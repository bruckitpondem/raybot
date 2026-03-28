import { NextResponse } from "next/server";

const replies = [
  "Thank you for sharing that. There is no rush to fix anything—sometimes simply noticing what you feel is enough for today.",
  "What you described matters. Many people find it helpful to wonder gently: what might my mind be trying to protect me from here?",
  "Hearing you. Wellbeing often grows in small steps. Is there one tiny thing that might feel a little kinder for you right now?",
  "That sounds heavy. You are not alone in carrying thoughts like these. What would it feel like to offer yourself the same patience you would a good friend?",
  "The subconscious sometimes speaks in patterns, dreams, or tension in the body. There is no wrong way to explore—only what feels safe for you.",
];

export async function POST(request: Request) {
  let body: { message?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const text = typeof body.message === "string" ? body.message.trim() : "";
  if (!text) {
    return NextResponse.json({ error: "Message required" }, { status: 400 });
  }

  const idx =
    [...text].reduce((a, c) => a + c.charCodeAt(0), 0) % replies.length;
  const reply = replies[idx] ?? replies[0];

  return NextResponse.json({ reply });
}

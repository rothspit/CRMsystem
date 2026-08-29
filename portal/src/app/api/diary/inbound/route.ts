import { NextRequest, NextResponse } from "next/server";
import { ingestHeavenDiary, type InboundPayload } from "@/lib/diary-inbound";

export const runtime = "nodejs";

/**
 * ヘブン「他サイトへの同時投稿」→ メール受信サービス → webhook。
 * JSON / Mailgun風 multipart 対応。DIARY_INBOUND_SECRET があれば secret 必須。
 */
export async function POST(req: NextRequest) {
  const expected = process.env.DIARY_INBOUND_SECRET;
  const contentType = req.headers.get("content-type") ?? "";
  let payload: InboundPayload;

  try {
    if (contentType.includes("application/json")) {
      payload = (await req.json()) as InboundPayload;
    } else if (
      contentType.includes("multipart/form-data") ||
      contentType.includes("application/x-www-form-urlencoded")
    ) {
      const form = await req.formData();
      payload = {
        to: String(form.get("recipient") || form.get("to") || form.get("To") || ""),
        subject: String(form.get("subject") || form.get("Subject") || ""),
        text: String(
          form.get("body-plain") || form.get("text") || form.get("stripped-text") || "",
        ),
        html: String(form.get("body-html") || form.get("html") || ""),
        secret: String(form.get("secret") || req.headers.get("x-diary-secret") || ""),
      };
    } else {
      return NextResponse.json({ error: "unsupported content-type" }, { status: 415 });
    }
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  if (!payload.to) {
    return NextResponse.json({ error: "to is required" }, { status: 400 });
  }

  const result = await ingestHeavenDiary(payload, expected);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true, diary: result.diary }, { status: 201 });
}

export async function GET() {
  return NextResponse.json({
    service: "diary-inbound",
    hint: "POST JSON or multipart from Heaven email forward / Mailgun inbound",
    example: {
      to: "diary+misaki@your-domain.com",
      subject: "今日の出勤",
      text: "本文です",
      secret: "(if DIARY_INBOUND_SECRET is set)",
    },
  });
}

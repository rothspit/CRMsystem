import { NextRequest, NextResponse } from "next/server";
import { ingestHeavenDiary, type InboundPayload } from "@/lib/diary-inbound";
import { collectFormFiles, saveInboundImageFiles } from "@/lib/diary-media";

export const runtime = "nodejs";

/**
 * ヘブン「他サイトへの同時投稿」→ メール受信サービス → この webhook。
 * ヘブン側をこちらから操作する実装はない。JSON / Mailgun 風 multipart。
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
      const files = collectFormFiles(form);
      const saved = await saveInboundImageFiles(files);
      payload = {
        to: String(
          form.get("recipient") || form.get("to") || form.get("To") || "",
        ),
        from: String(form.get("from") || form.get("From") || form.get("sender") || ""),
        subject: String(form.get("subject") || form.get("Subject") || ""),
        text: String(
          form.get("body-plain") || form.get("text") || form.get("stripped-text") || "",
        ),
        html: String(form.get("body-html") || form.get("html") || form.get("stripped-html") || ""),
        imageUrls: saved,
        secret: String(form.get("secret") || req.headers.get("x-diary-secret") || ""),
      };
    } else {
      return NextResponse.json({ error: "unsupported content-type" }, { status: 415 });
    }
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const headerSecret = req.headers.get("x-diary-secret");
  if (headerSecret && !payload.secret) payload.secret = headerSecret;

  const result = await ingestHeavenDiary(payload, expected);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true, diary: result.diary }, { status: 201 });
}

export async function GET() {
  return NextResponse.json({
    service: "diary-inbound",
    hint: "Heaven simultaneous-post email → Mailgun/SendGrid inbound → POST here. No Heaven-side product work.",
    example: {
      to: "diary@your-domain.com",
      from: "美咲 <noreply@cityheaven.net>",
      subject: "今日の出勤",
      text: "こんにちは、美咲です。",
    },
  });
}

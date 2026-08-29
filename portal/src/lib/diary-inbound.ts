import { getCastByInboundLocal } from "./seed";
import { appendDiary } from "./diary-store";
import type { Diary } from "./types";

export type InboundPayload = {
  to: string;
  subject?: string;
  text?: string;
  html?: string;
  imageUrls?: string[];
  postedAt?: string;
  secret?: string;
};

function extractLocalPart(to: string): string {
  const addr = to.trim().toLowerCase();
  const withoutAngle = addr.replace(/^.*</, "").replace(/>.*$/, "");
  return withoutAngle.split("@")[0] ?? withoutAngle;
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function titleFrom(subject: string | undefined, body: string): string {
  if (subject?.trim() && !/^re:/i.test(subject)) return subject.trim().slice(0, 80);
  const first = body.split(/\n/).map((l) => l.trim()).find(Boolean);
  return (first ?? "写メ日記").slice(0, 40);
}

export async function ingestHeavenDiary(
  payload: InboundPayload,
  expectedSecret?: string,
): Promise<{ ok: true; diary: Diary } | { ok: false; error: string; status: number }> {
  if (expectedSecret && payload.secret !== expectedSecret) {
    return { ok: false, error: "unauthorized", status: 401 };
  }

  const local = extractLocalPart(payload.to);
  const cast = getCastByInboundLocal(local);
  if (!cast) {
    return { ok: false, error: `unknown inbound address: ${local}`, status: 404 };
  }

  const body =
    (payload.text && payload.text.trim()) ||
    (payload.html ? stripHtml(payload.html) : "") ||
    "";

  if (!body && !(payload.imageUrls && payload.imageUrls.length)) {
    return { ok: false, error: "empty body", status: 400 };
  }

  const diary: Diary = {
    id: `diary_${Date.now().toString(36)}`,
    castId: cast.id,
    storeId: cast.storeId,
    title: titleFrom(payload.subject, body),
    body: body || "（画像のみ）",
    images: payload.imageUrls ?? [],
    postedAt: payload.postedAt ?? new Date().toISOString(),
    source: "heaven",
    status: "published",
  };

  await appendDiary(diary);
  return { ok: true, diary };
}

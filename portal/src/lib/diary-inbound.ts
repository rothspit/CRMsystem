import { appendDiary } from "./diary-store";
import {
  extractImageUrlsFromHtml,
  resolveInboundCast,
  stripHtml,
  titleFrom,
  type InboundPayload,
} from "./diary-match";
import type { Diary } from "./types";

export type { InboundPayload } from "./diary-match";
export {
  extractImageUrlsFromHtml,
  extractLocalPart,
  extractLocalParts,
  matchCastByName,
  resolveInboundCast,
  stripHtml,
  titleFrom,
} from "./diary-match";

export async function ingestHeavenDiary(
  payload: InboundPayload,
  expectedSecret?: string,
): Promise<{ ok: true; diary: Diary } | { ok: false; error: string; status: number }> {
  if (expectedSecret && payload.secret !== expectedSecret) {
    return { ok: false, error: "unauthorized", status: 401 };
  }

  if (!payload.to?.trim()) {
    return { ok: false, error: "to is required", status: 400 };
  }

  const cast = resolveInboundCast(payload);
  if (!cast) {
    return { ok: false, error: "could not match cast from address or name", status: 404 };
  }

  const body =
    (payload.text && payload.text.trim()) ||
    (payload.html ? stripHtml(payload.html) : "") ||
    "";

  const htmlImages = payload.html ? extractImageUrlsFromHtml(payload.html) : [];
  const images = [...(payload.imageUrls ?? []), ...htmlImages];

  if (!body && images.length === 0) {
    return { ok: false, error: "empty body", status: 400 };
  }

  const diary: Diary = {
    id: `diary_${Date.now().toString(36)}`,
    castId: cast.id,
    storeId: cast.storeId,
    title: titleFrom(payload.subject, body),
    body: body || "（画像のみ）",
    images,
    postedAt: payload.postedAt ?? new Date().toISOString(),
    source: "heaven",
    status: "published",
  };

  await appendDiary(diary);
  return { ok: true, diary };
}

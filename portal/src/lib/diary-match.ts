import {
  casts,
  getCastByInboundLocal,
  getCastsByStore,
  getStoreByInboundLocal,
} from "./seed";
import type { Cast } from "./types";

export type InboundPayload = {
  to: string;
  from?: string;
  subject?: string;
  text?: string;
  html?: string;
  imageUrls?: string[];
  postedAt?: string;
  secret?: string;
};

export function extractLocalPart(to: string): string {
  const addr = to.trim().toLowerCase();
  const withoutAngle = addr.replace(/^.*</, "").replace(/>.*$/, "");
  return withoutAngle.split("@")[0] ?? withoutAngle;
}

export function extractLocalParts(to: string): string[] {
  return to
    .split(/[,;]/)
    .map((part) => extractLocalPart(part))
    .filter(Boolean);
}

export function stripHtml(html: string): string {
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

export function extractImageUrlsFromHtml(html: string): string[] {
  const urls: string[] = [];
  const re = /<img[^>]+src=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    const src = match[1];
    if (src && !src.startsWith("cid:") && /^https?:\/\//i.test(src)) {
      urls.push(src);
    }
  }
  return urls;
}

export function titleFrom(subject: string | undefined, body: string): string {
  if (subject?.trim() && !/^re:/i.test(subject) && !/写メ日記/.test(subject)) {
    return subject.trim().slice(0, 80);
  }
  const first = body.split(/\n/).map((l) => l.trim()).find(Boolean);
  return (first ?? "写メ日記").slice(0, 40);
}

export function matchCastByName(list: Cast[], haystack: string): Cast | undefined {
  const compact = haystack.replace(/\s+/g, "");
  if (!compact) return undefined;
  const ranked = [...list].sort((a, b) => b.name.length - a.name.length);
  return ranked.find((c) => c.name.length >= 2 && compact.includes(c.name));
}

/**
 * ヘブン同時投稿メールから在籍を決める。
 * ヘブン側の個別アドレス登録は不要。店舗のいつもの宛先 + 源氏名で足りる。
 */
export function resolveInboundCast(payload: InboundPayload): Cast | undefined {
  const locals = extractLocalParts(payload.to);
  const plusKeys = locals.flatMap((local) => {
    const plus = local.includes("+") ? local.split("+")[1] : local;
    return [local, plus];
  });

  for (const key of plusKeys) {
    const byAlias = getCastByInboundLocal(key);
    if (byAlias) return byAlias;
  }

  const haystack = [
    payload.from ?? "",
    payload.subject ?? "",
    payload.text ?? "",
    payload.html ? stripHtml(payload.html) : "",
  ].join("\n");

  let scoped: Cast[] = casts;
  for (const key of plusKeys) {
    const store = getStoreByInboundLocal(key);
    if (store) {
      scoped = getCastsByStore(store.id);
      break;
    }
  }

  return matchCastByName(scoped, haystack) ?? matchCastByName(casts, haystack);
}

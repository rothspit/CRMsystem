import type { Cast, Diary, NewsItem, Store } from "./types";
// NewsItem alias kept in types.ts

export const BRAND = {
  name: "人妻の蜜",
  tagline: "とろける午後を、あなたに。",
  domainHint: "mitsu.example.com",
} as const;

export const stores: Store[] = [
  {
    id: "store_shibuya",
    slug: "shibuya",
    name: "渋谷店",
    area: "東京・渋谷",
    address: "東京都渋谷区（住所は公開時に確定）",
    tel: "000-0000-0000",
    hours: "10:00 – 翌5:00",
    blurb: "都心で過ごす、大人のひととき。",
    status: "open",
  },
  {
    id: "store_chiba",
    slug: "chiba",
    name: "千葉店",
    area: "千葉",
    address: "千葉県（オープン準備中・住所は追って掲載）",
    tel: "000-0000-0000",
    hours: "準備中",
    blurb: "千葉に、新しい蜜がひらく。",
    status: "coming_soon",
    isNew: true,
  },
];

export const casts: Cast[] = [
  {
    id: "cast_misaki",
    storeId: "store_shibuya",
    name: "美咲",
    age: 32,
    height: 165,
    sizes: "B88 W58 H86",
    catchCopy: "穏やかな微笑みの奥に。",
    profile: "丁寧な会話と、落ち着いた空気感が持ち味。初回の方も安心して過ごせます。",
    inboundEmailLocal: "diary+misaki",
    scheduleNote: "火・水・金・土",
  },
  {
    id: "cast_yuko",
    storeId: "store_shibuya",
    name: "優子",
    age: 35,
    height: 158,
    sizes: "B86 W59 H88",
    catchCopy: "熟れた時間を、ゆっくりと。",
    profile: "聞き上手で、リラックスした空間づくりが得意です。",
    inboundEmailLocal: "diary+yuko",
    scheduleNote: "水・木・土・日",
  },
  {
    id: "cast_nana",
    storeId: "store_shibuya",
    name: "奈々",
    age: 29,
    height: 162,
    sizes: "B84 W56 H85",
    catchCopy: "甘い声と、短い午後。",
    profile: "明るく柔らかい雰囲気。リピーターの多い在籍です。",
    inboundEmailLocal: "diary+nana",
    scheduleNote: "月・木・金・土",
  },
  {
    id: "cast_kaori",
    storeId: "store_chiba",
    name: "香織",
    age: 34,
    height: 160,
    sizes: "B87 W58 H87",
    catchCopy: "千葉から届ける、蜜の気配。",
    profile: "オープンメンバー。落ち着いた大人の魅力でお迎えします。",
    inboundEmailLocal: "diary+kaori",
    scheduleNote: "火・金・土・日",
  },
  {
    id: "cast_rina",
    storeId: "store_chiba",
    name: "里奈",
    age: 31,
    height: 155,
    sizes: "B85 W57 H86",
    catchCopy: "小さくても、濃い蜜。",
    profile: "笑顔が印象的。千葉店の顔として出勤予定です。",
    inboundEmailLocal: "diary+rina",
    scheduleNote: "水・木・土",
  },
];

export const seedDiaries: Diary[] = [
  {
    id: "diary_001",
    castId: "cast_misaki",
    storeId: "store_shibuya",
    title: "今日も出勤しています",
    body: "こんにちは、美咲です。\n今日も渋谷でお待ちしています。ゆっくりした時間を過ごしませんか。",
    images: [],
    postedAt: "2026-08-29T14:20:00+09:00",
    source: "heaven",
    status: "published",
  },
  {
    id: "diary_002",
    castId: "cast_kaori",
    storeId: "store_chiba",
    title: "千葉店、まもなくオープンです",
    body: "香織です。千葉店のオープンに向けて準備中です。会える日を楽しみにしています。",
    images: [],
    postedAt: "2026-08-29T12:05:00+09:00",
    source: "heaven",
    status: "published",
  },
  {
    id: "diary_003",
    castId: "cast_yuko",
    storeId: "store_shibuya",
    title: "夕暮れ時の出勤",
    body: "優子です。金曜の夜、渋谷でお待ちしています。",
    images: [],
    postedAt: "2026-08-28T21:40:00+09:00",
    source: "heaven",
    status: "published",
  },
  {
    id: "diary_004",
    castId: "cast_rina",
    storeId: "store_chiba",
    title: "はじめまして",
    body: "里奈です。千葉店でお会いできるのを楽しみにしています。",
    images: [],
    postedAt: "2026-08-28T18:00:00+09:00",
    source: "heaven",
    status: "published",
  },
];

export const newsItems: NewsItem[] = [
  {
    id: "news_001",
    title: "千葉店 NEW OPEN 準備中",
    date: "2026-08-20",
    storeId: "all",
    body: "人妻の蜜 千葉店のオープン準備を進めています。詳細は追ってお知らせします。",
  },
  {
    id: "news_002",
    title: "写メ日記をポータルでも公開します",
    date: "2026-08-25",
    storeId: "all",
    body: "ヘブンで投稿いただいた写メ日記を、オフィシャルでも順次掲載していきます。",
  },
  {
    id: "news_003",
    title: "渋谷店 営業時間のご案内",
    date: "2026-08-10",
    storeId: "store_shibuya",
    body: "受付 10:00〜翌5:00 で営業しております。",
  },
];

export function getStoreBySlug(slug: string) {
  return stores.find((s) => s.slug === slug);
}
export function getStoreById(id: string) {
  return stores.find((s) => s.id === id);
}
export function getCastById(id: string) {
  return casts.find((c) => c.id === id);
}
export function getCastsByStore(storeId: string) {
  return casts.filter((c) => c.storeId === storeId);
}
export function getCastByInboundLocal(local: string) {
  const key = local.toLowerCase();
  return casts.find((c) => c.inboundEmailLocal.toLowerCase() === key);
}
export function formatDiaryDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${mm}.${dd} ${hh}:${mi}`;
}

import type { Cast, Course, Diary, NewsItem, Store } from "./types";

export const BRAND = {
  name: "人妻の蜜",
  tagline: "とろける午後を、あなたに。",
  domainHint: "h-mitsu.com",
} as const;

/** 西船橋・葛西・錦糸町で使っているゴールド料金。千葉は未設定。 */
export const MITSU_GOLD_COURSES: Course[] = [
  { minutes: 60, price: 15000, label: "ゴールド 60分" },
  { minutes: 80, price: 19000, label: "ゴールド 80分" },
  { minutes: 100, price: 23000, label: "ゴールド 100分" },
  { minutes: 120, price: 27000, label: "ゴールド 120分" },
  { minutes: 150, price: 33000, label: "ゴールド 150分" },
  { minutes: 180, price: 39000, label: "ゴールド 180分" },
];

export const stores: Store[] = [
  {
    id: "store_nishi",
    code: "hitoduma_nishi",
    slug: "nishifuna",
    name: "西船橋店",
    shortName: "西船橋",
    area: "千葉・西船橋",
    address: null,
    tel: "050-1743-9555",
    hours: "10:00 – 翌5:00",
    blurb: "本店。西船橋駅からはじまる、大人の午後。",
    accessNote: "西船橋駅・幕張本郷・市川ほか出張。店舗住所は掲載しません。",
    status: "open",
    role: "flagship",
    inboundLocals: ["nishi", "nishifuna", "hitoduma_nishi"],
    courses: MITSU_GOLD_COURSES,
  },
  {
    id: "store_kasai",
    code: "kasai",
    slug: "kasai",
    name: "葛西店",
    shortName: "葛西",
    area: "東京・葛西",
    address: null,
    tel: null,
    hours: "10:00 – 翌5:00",
    blurb: "葛西・西葛西エリアの展開店。",
    accessNote: "葛西駅周辺ほか出張。店舗住所は掲載しません。",
    status: "open",
    role: "area",
    inboundLocals: ["kasai", "hmitsu_kasai"],
    courses: MITSU_GOLD_COURSES,
  },
  {
    id: "store_chiba",
    code: "hmitsu_chiba",
    slug: "chiba",
    name: "千葉店",
    shortName: "千葉",
    area: "千葉",
    address: null,
    tel: "050-1741-0404",
    hours: "準備中",
    blurb: "千葉に、新しい蜜がひらく。",
    accessNote: "エリアはオープン時にお知らせします。住所は掲載しません。",
    status: "coming_soon",
    role: "next",
    isNew: true,
    inboundLocals: ["chiba", "hmitsu_chiba"],
    courses: [],
  },
  {
    id: "store_kinshi",
    code: "hmitsu_kinshicho",
    slug: "kinshicho",
    name: "錦糸町店",
    shortName: "錦糸町",
    area: "東京・錦糸町",
    address: null,
    tel: "050-1743-9555",
    hours: "10:00 – 翌5:00",
    blurb: "既存URL互換。メイン導線には出していません。",
    accessNote: "錦糸町駅周辺ほか出張。",
    status: "open",
    role: "compat",
    inboundLocals: ["kinshi", "kinshicho", "hmitsu_kinshicho"],
    courses: MITSU_GOLD_COURSES,
  },
];

export const casts: Cast[] = [
  {
    id: "cast_misaki",
    storeId: "store_nishi",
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
    storeId: "store_nishi",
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
    storeId: "store_nishi",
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
    id: "cast_akari",
    storeId: "store_kasai",
    name: "あかり",
    age: 33,
    height: 160,
    sizes: "B90 W59 H88",
    catchCopy: "葛西で待つ、やわらかな夜。",
    profile: "笑顔が印象的。会話もタッチも急がないタイプです。",
    inboundEmailLocal: "diary+akari",
    scheduleNote: "火・金・土・日",
  },
  {
    id: "cast_saori",
    storeId: "store_kasai",
    name: "沙織",
    age: 36,
    height: 157,
    sizes: "B86 W60 H87",
    catchCopy: "落ち着いた色気を、駅の近くで。",
    profile: "穏やかで包容力のある時間を大切にしています。",
    inboundEmailLocal: "diary+saori",
    scheduleNote: "水・木・土",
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
    storeId: "store_nishi",
    title: "今日も出勤しています",
    body: "こんにちは、美咲です。\n今日も西船橋でお待ちしています。ゆっくりした時間を過ごしませんか。",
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
    castId: "cast_akari",
    storeId: "store_kasai",
    title: "葛西で待っています",
    body: "あかりです。金曜の夜、葛西でお待ちしています。",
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
    body: "ヘブンで書いていただいた写メ日記を、同時投稿でオフィシャルにも掲載していきます。",
  },
  {
    id: "news_003",
    title: "西船橋店 営業時間のご案内",
    date: "2026-08-10",
    storeId: "store_nishi",
    body: "受付 10:00〜翌5:00 で営業しております。",
  },
];

export function primaryStores() {
  return stores.filter((s) => s.role !== "compat");
}

export function compatStores() {
  return stores.filter((s) => s.role === "compat");
}

export function getStoreBySlug(slug: string) {
  return stores.find((s) => s.slug === slug);
}

export function getStoreById(id: string) {
  return stores.find((s) => s.id === id);
}

export function getStoreByInboundLocal(local: string) {
  const key = local.toLowerCase();
  return stores.find((s) => s.inboundLocals.some((a) => a.toLowerCase() === key));
}

export function getCastById(id: string) {
  return casts.find((c) => c.id === id);
}

export function getCastsByStore(storeId: string) {
  return casts.filter((c) => c.storeId === storeId);
}

export function getCastByInboundLocal(local: string) {
  const key = local.toLowerCase().replace(/^diary\+/, "");
  return casts.find((c) => {
    const aliases = [
      c.inboundEmailLocal.toLowerCase(),
      c.inboundEmailLocal.toLowerCase().replace(/^diary\+/, ""),
      c.name.toLowerCase(),
    ];
    return aliases.includes(key) || aliases.includes(local.toLowerCase());
  });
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

export function formatYen(n: number) {
  return `¥${n.toLocaleString("ja-JP")}`;
}

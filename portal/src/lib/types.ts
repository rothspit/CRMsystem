export type StoreStatus = "open" | "coming_soon";

export type StoreRole = "flagship" | "area" | "next" | "compat";

export type Course = {
  minutes: number;
  price: number | null;
  label: string;
};

export type Store = {
  id: string;
  /** CRM `stores.code` */
  code: string;
  slug: string;
  name: string;
  shortName: string;
  area: string;
  /** null = 公開しない（千葉など） */
  address: string | null;
  tel: string | null;
  hours: string;
  blurb: string;
  accessNote: string;
  status: StoreStatus;
  role: StoreRole;
  isNew?: boolean;
  inboundLocals: string[];
  courses: Course[];
};

export type Cast = {
  id: string;
  storeId: string;
  name: string;
  age: number;
  height: number;
  sizes: string;
  catchCopy: string;
  profile: string;
  /** ポータル側の振り分け用。ヘブンに登録する必要はない */
  inboundEmailLocal: string;
  scheduleNote: string;
};

export type DiaryStatus = "published" | "pending" | "hidden";

export type Diary = {
  id: string;
  castId: string;
  storeId: string;
  title: string;
  body: string;
  images: string[];
  postedAt: string;
  source: "heaven" | "manual";
  status: DiaryStatus;
};

export type NewsItem = {
  id: string;
  title: string;
  date: string;
  storeId: string | "all";
  body: string;
};

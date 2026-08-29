export type StoreStatus = "open" | "coming_soon";

export type Store = {
  id: string;
  slug: string;
  name: string;
  area: string;
  address: string;
  tel: string;
  hours: string;
  blurb: string;
  status: StoreStatus;
  isNew?: boolean;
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

import type { Metadata } from "next";
import { DiaryItem } from "@/components/DiaryItem";
import { SiteHeader } from "@/components/SiteHeader";
import { listDiaries } from "@/lib/diary-store";
import { primaryStores } from "@/lib/seed";
import Link from "next/link";

export const metadata: Metadata = { title: "写メ日記" };

type Props = { searchParams: Promise<{ store?: string }> };

export default async function DiaryListPage({ searchParams }: Props) {
  const { store: storeSlug } = await searchParams;
  const visibleStores = primaryStores();
  const store = visibleStores.find((s) => s.slug === storeSlug);
  const diaries = await listDiaries({ storeId: store?.id });

  return (
    <>
      <SiteHeader active="/diary" />
      <section className="section" style={{ paddingTop: "2rem" }}>
        <div className="sectionHead">
          <h2>写メ日記</h2>
          <p>ヘブンの同時投稿で届きます。ポータル側の投稿画面はありません。</p>
        </div>
        <div className="filters">
          <Link href="/diary" data-active={!storeSlug ? "true" : "false"}>すべて</Link>
          {visibleStores.map((s) => (
            <a
              key={s.id}
              href={`/diary?store=${s.slug}`}
              data-active={storeSlug === s.slug ? "true" : "false"}
            >
              {s.name}
            </a>
          ))}
        </div>
        <div className="diaryList">
          {diaries.length ? (
            diaries.map((d) => <DiaryItem key={d.id} diary={d} />)
          ) : (
            <p className="muted">該当する日記がありません</p>
          )}
        </div>
      </section>
    </>
  );
}

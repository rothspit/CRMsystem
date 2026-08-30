import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CastCard } from "@/components/CastCard";
import { DiaryItem } from "@/components/DiaryItem";
import { SiteHeader } from "@/components/SiteHeader";
import { listDiaries } from "@/lib/diary-store";
import { formatYen, getCastsByStore, getStoreBySlug, stores } from "@/lib/seed";
import styles from "./store.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return stores.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: getStoreBySlug(slug)?.name ?? "店舗" };
}

export default async function StorePage({ params }: Props) {
  const { slug } = await params;
  const store = getStoreBySlug(slug);
  if (!store) notFound();

  const castList = getCastsByStore(store.id);
  const diaries = (await listDiaries({ storeId: store.id })).slice(0, 5);
  const coming = store.status === "coming_soon";

  return (
    <>
      <SiteHeader active="/stores" />
      <div className={styles.hero}>
        {store.role === "flagship" ? <span className={styles.badge}>本店</span> : null}
        {coming ? <span className={styles.badge}>COMING SOON</span> : null}
        <h1>{store.name}</h1>
        <p className={styles.blurb}>{store.blurb}</p>
        <div className={styles.meta}>
          <span>{store.hours}</span>
          {store.tel ? <span>TEL {store.tel}</span> : null}
        </div>
        <div className="btnRow">
          <a className="btn btnPrimary" href="#cast">
            在籍を見る
          </a>
          <a className="btn" href="#diary">
            写メ日記
          </a>
          <a className="btn" href="#price">
            料金
          </a>
        </div>
      </div>

      <section className="section" id="cast">
        <div className="sectionHead">
          <h2>在籍</h2>
          <p>{coming ? "オープンメンバー（仮）" : "クリックでプロフィール・日記へ"}</p>
        </div>
        <div className="grid4">
          {castList.map((c) => (
            <CastCard key={c.id} cast={c} store={store} />
          ))}
        </div>
      </section>

      <section className="section" id="diary">
        <div className="sectionHead">
          <h2>写メ日記</h2>
          <p>この店の在籍分（ヘブン同時投稿）</p>
        </div>
        <div className="diaryList">
          {diaries.length ? (
            diaries.map((d) => <DiaryItem key={d.id} diary={d} />)
          ) : (
            <p className="muted">まだ日記がありません</p>
          )}
        </div>
      </section>

      <section className="section" id="price">
        <div className="sectionHead">
          <h2>料金</h2>
          <p>
            {store.courses.length
              ? "ゴールドコース（税込）"
              : "料金はオープン時に掲載します"}
          </p>
        </div>
        <div className={styles.panel}>
          {store.courses.length ? (
            store.courses.map((c) => (
              <div key={c.label} className={styles.row}>
                <span>{c.label}</span>
                <span>{c.price != null ? formatYen(c.price) : "未定"}</span>
              </div>
            ))
          ) : (
            <p className="muted">コースはまだ公開していません。</p>
          )}
        </div>
      </section>

      <section className="section" id="access">
        <div className="sectionHead">
          <h2>アクセス</h2>
        </div>
        <div className={styles.panel}>
          <p>{store.accessNote}</p>
          {store.address ? <p style={{ marginTop: "0.5rem" }}>{store.address}</p> : null}
        </div>
      </section>
    </>
  );
}

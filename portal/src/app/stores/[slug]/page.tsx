import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CastCard } from "@/components/CastCard";
import { DiaryItem } from "@/components/DiaryItem";
import { SiteHeader } from "@/components/SiteHeader";
import { listDiaries } from "@/lib/diary-store";
import { getCastsByStore, getStoreBySlug, stores } from "@/lib/seed";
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

  return (
    <>
      <SiteHeader active="/stores" />
      <div className={styles.hero}>
        {store.isNew ? <span className={styles.badge}>NEW OPEN</span> : null}
        <h1>{store.name}</h1>
        <p className={styles.blurb}>{store.blurb}</p>
        <div className={styles.meta}>
          <span>{store.hours}</span>
          <span>{store.address}</span>
          <span>TEL {store.tel}</span>
        </div>
        <div className="btnRow">
          <a className="btn btnPrimary" href="#cast">在籍を見る</a>
          <a className="btn" href="#diary">写メ日記</a>
          <a className="btn" href="#price">料金</a>
        </div>
      </div>

      <section className="section" id="cast">
        <div className="sectionHead">
          <h2>在籍</h2>
          <p>クリックでプロフィール・日記へ</p>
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
          <p>この店の在籍分（ヘブン転送）</p>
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
          <p>仮の枠。公開時に確定金額を入れます</p>
        </div>
        <div className={styles.panel}>
          <div className={styles.row}><span>60分</span><span>¥XX,000</span></div>
          <div className={styles.row}><span>90分</span><span>¥XX,000</span></div>
          <div className={styles.row}><span>120分</span><span>¥XX,000</span></div>
        </div>
      </section>

      <section className="section" id="access">
        <div className="sectionHead"><h2>アクセス</h2></div>
        <div className={styles.panel}>
          <p>{store.address}</p>
          <p className="muted" style={{ marginTop: "0.5rem" }}>
            地図埋め込みは住所確定後に追加
          </p>
        </div>
      </section>
    </>
  );
}

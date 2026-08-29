import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiaryItem } from "@/components/DiaryItem";
import { SiteHeader } from "@/components/SiteHeader";
import { listDiaries } from "@/lib/diary-store";
import { casts, getCastById, getStoreById } from "@/lib/seed";
import styles from "./cast.module.css";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return casts.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: getCastById(id)?.name ?? "在籍" };
}

export default async function CastPage({ params }: Props) {
  const { id } = await params;
  const cast = getCastById(id);
  if (!cast) notFound();
  const store = getStoreById(cast.storeId);
  const diaries = (await listDiaries({ castId: cast.id })).slice(0, 8);

  return (
    <>
      <SiteHeader active="/stores" />
      <div className={styles.layout}>
        <div className={styles.photo} aria-hidden>
          <span>写真エリア</span>
        </div>
        <div>
          <h1>{cast.name}</h1>
          <p className={styles.meta}>
            T{cast.height} / {cast.sizes} / {cast.age}歳
            {store ? ` ｜ ${store.name}` : ""}
          </p>
          <p className={styles.catch}>{cast.catchCopy}</p>
          <p className={styles.profile}>{cast.profile}</p>
          <div className={styles.sched}>
            <h3>出勤メモ</h3>
            <p>{cast.scheduleNote}</p>
          </div>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            転送アドレス（運用）: {cast.inboundEmailLocal}@（ドメイン）
          </p>
          <div className="btnRow">
            <a className="btn btnPrimary" href={store ? `/stores/${store.slug}` : "/stores"}>
              店舗に戻る
            </a>
            <a className="btn" href="#diary">写メ日記</a>
          </div>
        </div>
      </div>

      <section className="section" id="diary">
        <div className="sectionHead">
          <h2>{cast.name}の写メ日記</h2>
          <p>ヘブン転送分</p>
        </div>
        <div className="diaryList">
          {diaries.length ? (
            diaries.map((d) => <DiaryItem key={d.id} diary={d} />)
          ) : (
            <p className="muted">まだ日記がありません</p>
          )}
        </div>
      </section>
    </>
  );
}

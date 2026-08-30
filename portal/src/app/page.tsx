import Link from "next/link";
import { CastCard } from "@/components/CastCard";
import { DiaryItem } from "@/components/DiaryItem";
import { SiteHeader } from "@/components/SiteHeader";
import { StoreTile } from "@/components/StoreTile";
import { listDiaries } from "@/lib/diary-store";
import { BRAND, casts, getStoreById, primaryStores } from "@/lib/seed";
import styles from "./page.module.css";

export default async function HomePage() {
  const diaries = (await listDiaries()).slice(0, 3);
  const spotlight = casts.slice(0, 4);
  const [flagship, ...rest] = primaryStores();

  return (
    <>
      <SiteHeader active="/" />
      <section className={styles.hero}>
        <div className={styles.veil} aria-hidden />
        <p className={styles.eyebrow}>Official Portal</p>
        <h1 className={styles.brand}>{BRAND.name}</h1>
        <p className={styles.tagline}>{BRAND.tagline}</p>
        <div className="btnRow" style={{ justifyContent: "center" }}>
          {flagship ? (
            <Link className="btn btnPrimary" href={`/stores/${flagship.slug}`}>
              {flagship.name}を見る
            </Link>
          ) : null}
          {rest.map((s) => (
            <Link key={s.id} className="btn" href={`/stores/${s.slug}`}>
              {s.name}を見る
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="sectionHead">
          <h2>店舗を選ぶ</h2>
          <p>ブランドはひとつ。お店はあなたの街に。</p>
        </div>
        {flagship ? <StoreTile store={flagship} featured /> : null}
        <div className="grid2" style={{ marginTop: "1rem" }}>
          {rest.map((s) => (
            <StoreTile key={s.id} store={s} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="sectionHead">
          <h2>写メ日記</h2>
          <p>ヘブンの同時投稿で届きます</p>
        </div>
        <div className="diaryList">
          {diaries.map((d) => (
            <DiaryItem key={d.id} diary={d} />
          ))}
        </div>
        <p className={styles.more}>
          <Link href="/diary">写メ日記一覧へ →</Link>
        </p>
      </section>

      <section className="section">
        <div className="sectionHead">
          <h2>在籍ピックアップ</h2>
          <p>店舗ページで全員を確認できます</p>
        </div>
        <div className="grid4">
          {spotlight.map((c) => (
            <CastCard key={c.id} cast={c} store={getStoreById(c.storeId)} />
          ))}
        </div>
      </section>
    </>
  );
}

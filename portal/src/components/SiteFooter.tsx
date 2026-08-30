import Link from "next/link";
import { BRAND, compatStores } from "@/lib/seed";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  const compat = compatStores();
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>{BRAND.name}</div>
        <div className={styles.links}>
          <Link href="/stores">店舗</Link>
          <Link href="/diary">写メ日記</Link>
          <Link href="/recruit">求人</Link>
          <Link href="/news">お知らせ</Link>
          {compat.map((s) => (
            <Link key={s.id} href={`/stores/${s.slug}`}>
              {s.name}
            </Link>
          ))}
        </div>
        <p className={styles.note}>
          写メ日記はヘブン同時投稿の受け口です。ポータルからの投稿はありません。
        </p>
      </div>
    </footer>
  );
}

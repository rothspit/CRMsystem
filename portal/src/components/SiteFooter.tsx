import Link from "next/link";
import { BRAND } from "@/lib/seed";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>{BRAND.name}</div>
        <div className={styles.links}>
          <Link href="/stores">店舗</Link>
          <Link href="/diary">写メ日記</Link>
          <Link href="/recruit">求人</Link>
          <Link href="/news">お知らせ</Link>
        </div>
        <p className={styles.note}>ポータル MVP — ヘブン写メ日記転送対応</p>
      </div>
    </footer>
  );
}

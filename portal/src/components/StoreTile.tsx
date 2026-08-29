import Link from "next/link";
import type { Store } from "@/lib/types";
import styles from "./StoreTile.module.css";

export function StoreTile({ store }: { store: Store }) {
  return (
    <Link
      href={`/stores/${store.slug}`}
      className={`${styles.tile} ${store.isNew ? styles.isNew : ""}`}
    >
      {store.isNew ? <span className={styles.badge}>NEW OPEN</span> : null}
      <strong>{store.name}</strong>
      <span className={styles.area}>{store.area}</span>
      <span className={styles.blurb}>{store.blurb}</span>
      <span className={styles.cta}>店舗ページへ</span>
    </Link>
  );
}

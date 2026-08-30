import Link from "next/link";
import type { Store } from "@/lib/types";
import styles from "./StoreTile.module.css";

export function StoreTile({
  store,
  featured = false,
}: {
  store: Store;
  featured?: boolean;
}) {
  const badge =
    store.status === "coming_soon"
      ? "COMING SOON"
      : store.role === "flagship"
        ? "本店"
        : store.isNew
          ? "NEW OPEN"
          : null;

  return (
    <Link
      href={`/stores/${store.slug}`}
      className={`${styles.tile} ${featured ? styles.featured : ""} ${store.isNew ? styles.isNew : ""}`}
    >
      {badge ? <span className={styles.badge}>{badge}</span> : null}
      <strong>{store.name}</strong>
      <span className={styles.area}>{store.area}</span>
      <span className={styles.blurb}>{store.blurb}</span>
      <span className={styles.cta}>店舗ページへ</span>
    </Link>
  );
}

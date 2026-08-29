import Link from "next/link";
import type { Cast, Store } from "@/lib/types";
import styles from "./CastCard.module.css";

export function CastCard({ cast, store }: { cast: Cast; store?: Store }) {
  return (
    <Link href={`/cast/${cast.id}`} className={styles.card}>
      <div className={styles.photo} aria-hidden>
        <span>写真</span>
      </div>
      <div className={styles.meta}>
        <strong>{cast.name}</strong>
        <span>
          T{cast.height} / {cast.age}歳
          {store ? ` · ${store.name}` : ""}
        </span>
      </div>
    </Link>
  );
}

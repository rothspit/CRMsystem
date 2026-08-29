import Link from "next/link";
import { formatDiaryDate, getCastById, getStoreById } from "@/lib/seed";
import type { Diary } from "@/lib/types";
import styles from "./DiaryItem.module.css";

export function DiaryItem({ diary }: { diary: Diary }) {
  const cast = getCastById(diary.castId);
  const store = getStoreById(diary.storeId);

  return (
    <Link href={`/diary/${diary.id}`} className={styles.item}>
      <div className={styles.thumb} aria-hidden>
        {diary.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={diary.images[0]} alt="" />
        ) : (
          <span>写真</span>
        )}
      </div>
      <div className={styles.body}>
        <div className={styles.meta}>
          {formatDiaryDate(diary.postedAt)}
          {cast ? ` ｜ ${cast.name}` : ""}
          {store ? `（${store.name}）` : ""}
        </div>
        <h3>{diary.title}</h3>
        <p>{diary.body}</p>
      </div>
    </Link>
  );
}

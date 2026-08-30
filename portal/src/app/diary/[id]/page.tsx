import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { getDiaryById, listDiaries } from "@/lib/diary-store";
import { formatDiaryDate, getCastById, getStoreById } from "@/lib/seed";
import styles from "./detail.module.css";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const diaries = await listDiaries({ includeHidden: true });
  return diaries.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const diary = await getDiaryById(id);
  return { title: diary?.title ?? "写メ日記" };
}

export default async function DiaryDetailPage({ params }: Props) {
  const { id } = await params;
  const diary = await getDiaryById(id);
  if (!diary || diary.status !== "published") notFound();

  const cast = getCastById(diary.castId);
  const store = getStoreById(diary.storeId);

  return (
    <>
      <SiteHeader active="/diary" />
      <article className={styles.article}>
        <p className={styles.meta}>
          {formatDiaryDate(diary.postedAt)}
          {cast ? (
            <>
              {" ｜ "}
              <a href={`/cast/${cast.id}`}>{cast.name}</a>
            </>
          ) : null}
          {store ? (
            <>
              {"（"}
              <a href={`/stores/${store.slug}`}>{store.name}</a>
              {"）"}
            </>
          ) : null}
          {" ｜ via ヘブン同時投稿"}
        </p>
        <h1>{diary.title}</h1>
        {diary.images.length > 0 ? (
          <div className={styles.photos}>
            {diary.images.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" />
            ))}
          </div>
        ) : (
          <div className={styles.photoPlaceholder}>写真（転送時に表示）</div>
        )}
        <div className={`prose ${styles.body}`}>{diary.body}</div>
        <div className="btnRow">
          {cast ? (
            <Link className="btn btnPrimary" href={`/cast/${cast.id}`}>
              {cast.name}のプロフィール
            </Link>
          ) : null}
          <Link className="btn" href="/diary">
            日記一覧へ
          </Link>
        </div>
      </article>
    </>
  );
}

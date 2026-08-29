import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { getStoreById, newsItems } from "@/lib/seed";
import styles from "./news.module.css";

export const metadata: Metadata = { title: "お知らせ" };

export default function NewsPage() {
  const items = [...newsItems].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <SiteHeader active="/news" />
      <section className="section" style={{ paddingTop: "2rem" }}>
        <div className="sectionHead">
          <h2>お知らせ</h2>
          <p>全体・店舗ごとの告知</p>
        </div>
        <div className={styles.list}>
          {items.map((n) => {
            const store = n.storeId === "all" ? null : getStoreById(n.storeId);
            return (
              <article key={n.id} className={styles.item}>
                <div className={styles.meta}>
                  {n.date.replaceAll("-", ".")} ｜ {store ? store.name : "全体"}
                </div>
                <h3>{n.title}</h3>
                <p>{n.body}</p>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

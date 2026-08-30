import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { primaryStores } from "@/lib/seed";
import styles from "./recruit.module.css";

export const metadata: Metadata = { title: "求人" };

export default function RecruitPage() {
  return (
    <>
      <SiteHeader active="/recruit" />
      <section className="section" style={{ paddingTop: "2rem" }}>
        <div className="sectionHead">
          <h2>求人</h2>
          <p>ブランド横断。勤務地は店舗から選べます</p>
        </div>
        <div className={styles.panel}>
          <h3>募集概要（仮）</h3>
          <ul>
            <li>未経験歓迎・体入相談可</li>
            <li>日払い・高待遇（詳細は面接時）</li>
            <li>勤務地: 西船橋 / 葛西 / 千葉（準備中）</li>
          </ul>
        </div>
        <div className="grid2" style={{ marginTop: "1rem" }}>
          {primaryStores().map((s) => (
            <div key={s.id} className={styles.tile}>
              <strong>{s.name}で働く</strong>
              <span>応募: メール / LINE（公開時に設置）</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { StoreTile } from "@/components/StoreTile";
import { stores } from "@/lib/seed";

export const metadata: Metadata = { title: "店舗一覧" };

export default function StoresPage() {
  return (
    <>
      <SiteHeader active="/stores" />
      <section className="section" style={{ paddingTop: "2rem" }}>
        <div className="sectionHead">
          <h2>店舗一覧</h2>
          <p>行きたいお店を選んでください</p>
        </div>
        <div className="grid2">
          {stores.map((s) => (
            <StoreTile key={s.id} store={s} />
          ))}
        </div>
      </section>
    </>
  );
}

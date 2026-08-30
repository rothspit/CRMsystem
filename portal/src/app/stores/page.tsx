import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { StoreTile } from "@/components/StoreTile";
import { primaryStores } from "@/lib/seed";

export const metadata: Metadata = { title: "店舗一覧" };

export default function StoresPage() {
  const [flagship, ...rest] = primaryStores();
  return (
    <>
      <SiteHeader active="/stores" />
      <section className="section" style={{ paddingTop: "2rem" }}>
        <div className="sectionHead">
          <h2>店舗一覧</h2>
          <p>行きたいお店を選んでください。錦糸町はフッターから入れます。</p>
        </div>
        {flagship ? <StoreTile store={flagship} featured /> : null}
        <div className="grid2" style={{ marginTop: "1rem" }}>
          {rest.map((s) => (
            <StoreTile key={s.id} store={s} />
          ))}
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { BRAND } from "@/lib/seed";
import styles from "./SiteHeader.module.css";

const links = [
  { href: "/", label: "TOP" },
  { href: "/stores", label: "店舗" },
  { href: "/diary", label: "写メ日記" },
  { href: "/recruit", label: "求人" },
  { href: "/news", label: "お知らせ" },
] as const;

export function SiteHeader({ active }: { active?: string }) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.brand}>
        {BRAND.name}
      </Link>
      <nav className={styles.nav} aria-label="メイン">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={active === l.href ? styles.active : undefined}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

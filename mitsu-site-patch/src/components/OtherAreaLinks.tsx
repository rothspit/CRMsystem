import Link from 'next/link'
import { SECONDARY_LINK_AREAS } from '@/lib/hitoduma/public-areas'

/**
 * メイン導線から外したエリア・案内（SEO用テキストリンク）
 */
export default function OtherAreaLinks() {
  return (
    <div className="text-center pt-2">
      <p className="text-[10px] text-[#a8a29e] tracking-wider mb-2">その他のエリア・案内</p>
      <p className="text-[11px] text-[#78716c]">
        <Link href="/system" className="hover:text-[#b8860b] underline-offset-2 hover:underline">
          ご利用案内
        </Link>
        <span className="mx-2 text-[#d6d3d1]" aria-hidden>
          ·
        </span>
        <Link href="/recruit" className="hover:text-[#b8860b] underline-offset-2 hover:underline">
          求人情報
        </Link>
        {SECONDARY_LINK_AREAS.map((area) => (
          <span key={area.href}>
            <span className="mx-2 text-[#d6d3d1]" aria-hidden>
              ·
            </span>
            <Link href={area.href} className="hover:text-[#b8860b] underline-offset-2 hover:underline">
              {area.label}
            </Link>
          </span>
        ))}
      </p>
    </div>
  )
}

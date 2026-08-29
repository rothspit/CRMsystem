'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PRIMARY_AREAS, isComingSoon } from '@/lib/hitoduma/public-areas'

/**
 * メイン3枠: 西船橋（本店）・葛西・千葉
 * 錦糸町はフッター側へ移動
 */
export default function StoreAreaNav() {
  const pathname = usePathname()

  return (
    <nav className="border-b border-[#e7e5e4] bg-white px-2 py-2" aria-label="エリア別出勤情報">
      <div className="max-w-2xl mx-auto grid grid-cols-3 rounded-lg overflow-hidden border border-[#b8860b]/25 divide-x divide-[#b8860b]/15 shadow-sm">
        {PRIMARY_AREAS.map((area) => {
          const { href, label } = area
          const isActive =
            pathname === href || pathname === `${href}/` || pathname?.startsWith(`${href}/`)
          const coming = isComingSoon(area)
          const isFlagship = href === '/nishifuna'

          return (
            <Link
              key={href}
              href={href}
              className={[
                'relative text-center py-3 text-xs font-semibold tracking-wider transition-colors',
                coming
                  ? 'bg-gradient-to-br from-[#fbf7ee] via-[#f2e6cc] to-[#fffaf2] text-[#b8860b] hover:brightness-[0.99]'
                  : 'bg-white text-[#78716c] hover:bg-[#b8860b]/8 hover:text-[#1c1917]',
                isActive && coming ? 'ring-1 ring-inset ring-[#b8860b]/25' : '',
                isActive && !coming ? 'text-[#b8860b]' : '',
                isFlagship && !isActive ? 'text-[#44403c]' : '',
              ].join(' ')}
            >
              <span className="flex flex-col items-center justify-center gap-0.5 leading-none">
                <span
                  className={coming ? 'text-[13px] font-semibold tracking-[0.18em]' : undefined}
                  style={
                    coming
                      ? { fontFamily: "var(--font-noto-sans), 'Noto Sans JP', sans-serif" }
                      : undefined
                  }
                >
                  {label}
                </span>
                {isFlagship ? (
                  <span className="text-[9px] font-medium tracking-wider text-[#b8860b]/80">本店</span>
                ) : null}
                {coming ? (
                  <span className="text-[9px] font-medium tracking-wider text-[#8a6a1d]">準備中</span>
                ) : null}
              </span>

              {isActive && !coming ? (
                <span
                  className="pointer-events-none absolute inset-x-3 bottom-1 h-[2px] rounded-full bg-[#b8860b]/55"
                  aria-hidden
                />
              ) : null}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

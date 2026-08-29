import Link from 'next/link'
import { getBrand } from '@/lib/brand/get-brand'
import { getTodaySchedule, getDiariesByBrand } from '@/lib/brand/brand-queries'
import { HITODUMA_DEFAULT_STORE_CODE } from '@/lib/hitoduma/hitoduma-store'
import {
  FLAGSHIP_AREA,
  NEXT_OPEN_AREA,
  PRIMARY_AREAS,
  isComingSoon,
} from '@/lib/hitoduma/public-areas'
import type { Diary } from '@/lib/brand/brand-queries'
import ScheduleSection from './components/ScheduleSection'
import StoreAreaNav from '@/components/StoreAreaNav'
import OtherAreaLinks from '@/components/OtherAreaLinks'

export const revalidate = 60

const SLUG = 'hitomitsu'
const serif = "var(--font-noto-serif), 'Noto Serif JP', serif"

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-center mb-10">
      <h3 className="text-sm tracking-[0.2em] text-[#1c1917] mb-3" style={{ fontFamily: serif }}>
        {children}
      </h3>
      <div className="w-10 h-px bg-[#b8860b] mx-auto" />
    </div>
  )
}

function DiaryCard({ diary }: { diary: Diary }) {
  const girlName = diary.girl ? (diary.girl as any).name : null
  const imageUrl = (diary as any).image_url || diary.thumbnail_url
  const date = diary.published_at
    ? new Date(diary.published_at).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })
    : ''

  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition">
      <div className="aspect-square bg-[#f5f5f4] flex items-center justify-center overflow-hidden">
        {imageUrl ? (
          <img src={imageUrl} alt={diary.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl opacity-15">📝</span>
        )}
      </div>
      <div className="p-3">
        <p className="text-xs font-medium text-[#1c1917] truncate">{diary.title}</p>
        <div className="flex items-center justify-between mt-1.5">
          {girlName && <p className="text-[10px] text-[#b8860b]">{girlName}</p>}
          <p className="text-[10px] text-[#78716c] ml-auto">{date}</p>
        </div>
        {diary.content && (
          <p className="text-[10px] text-[#44403c] leading-relaxed line-clamp-2 mt-1.5">{diary.content}</p>
        )}
      </div>
    </div>
  )
}

export default async function MitsuPage() {
  const [brand, schedules, diaries] = await Promise.all([
    getBrand(SLUG),
    getTodaySchedule(SLUG, { hitodumaStore: HITODUMA_DEFAULT_STORE_CODE }),
    getDiariesByBrand({ limit: 8, forceSlug: SLUG }),
  ])

  const tagline = '優しい、性の解放を。'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: '人妻の蜜',
    description: brand.description || tagline,
    url: 'https://h-mitsu.com',
    telephone: brand.phone || undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: '船橋市',
      addressRegion: '千葉県',
      addressCountry: 'JP',
    },
    areaServed: ['西船橋', '葛西', '千葉', '幕張', '市川'],
    openingHours: 'Mo-Su 10:00-28:00',
  }

  return (
    <main className="min-h-screen bg-white text-[#1c1917] pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#b8860b]/30">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-end justify-between gap-3">
          <h1
            className="text-lg text-[#b8860b] tracking-[0.3em] font-medium"
            style={{ fontFamily: serif }}
          >
            人妻の蜜
          </h1>
          <p className="text-[10px] text-[#a8a29e] tracking-wider shrink-0 pb-0.5">
            西船橋本店 · 葛西 · 千葉準備中
          </p>
        </div>
      </header>

      <StoreAreaNav />

      {/* Hero: ブランド＋本店の位置づけだけ（出勤は次セクション） */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 90% 70% at 50% -10%, rgba(184,134,11,0.12), transparent 55%), linear-gradient(180deg, #fffaf2 0%, #ffffff 70%)',
          }}
        />
        <div className="relative py-16 px-4 text-center max-w-2xl mx-auto">
          <p className="text-[#b8860b] text-[10px] tracking-[0.5em] mb-6 uppercase">Delivery Health</p>
          <h2
            className="text-3xl md:text-4xl font-medium tracking-[0.3em] text-[#1c1917] mb-5"
            style={{ fontFamily: serif }}
          >
            人妻の蜜
          </h2>
          <div className="w-12 h-px bg-[#b8860b] mx-auto mb-6" />
          <p className="text-[#78716c] text-sm tracking-wider leading-relaxed mb-4">{tagline}</p>
          <p className="text-[#a8a29e] text-xs tracking-wider leading-relaxed max-w-md mx-auto">
            西船橋を本店に、葛西エリアへ展開中。
            <br />
            次は千葉店のオープンを準備しています。
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <Link
              href={FLAGSHIP_AREA.href}
              className="inline-block bg-[#b8860b] text-white text-[11px] px-6 py-3 tracking-[0.18em] hover:bg-[#a07508] transition"
            >
              西船橋本店の出勤を見る
            </Link>
            <Link
              href="/system"
              className="inline-block border border-[#b8860b]/35 text-[#b8860b] text-[11px] px-6 py-3 tracking-[0.18em] hover:bg-[#b8860b]/5 transition"
            >
              ご利用案内
            </Link>
          </div>
        </div>
      </section>

      <ScheduleSection
        brandId={brand.id}
        initialSchedules={schedules}
        locationPinLabel="西船橋"
        hitodumaStore={HITODUMA_DEFAULT_STORE_CODE}
      />

      {/* 店舗構成（本店を大きく、葛西・千葉を並べる） */}
      <section className="py-16 bg-[#fafaf9]">
        <div className="max-w-2xl mx-auto px-4">
          <SectionHeading>店舗・エリア</SectionHeading>
          <p className="text-center text-[#78716c] text-xs tracking-wider mb-8 leading-relaxed">
            本店は西船橋。葛西は展開エリア、千葉店はオープン準備中です。
          </p>

          <Link
            href={FLAGSHIP_AREA.href}
            className="block relative overflow-hidden bg-white border border-[#b8860b]/40 rounded-xl p-6 shadow-sm hover:shadow-md transition mb-3"
            aria-label="西船橋本店"
          >
            <p className="text-[10px] text-[#b8860b] tracking-[0.35em] mb-2" style={{ fontFamily: serif }}>
              FLAGSHIP
            </p>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xl tracking-wider text-[#1c1917]" style={{ fontFamily: serif }}>
                  西船橋本店
                </p>
                <p className="text-[12px] text-[#78716c] mt-2 tracking-wider leading-relaxed">
                  出勤・在籍の基準となる本店です。まずはこちらをご覧ください。
                </p>
              </div>
              <span className="shrink-0 text-[10px] tracking-wider text-white bg-[#b8860b] px-2.5 py-1">
                本店
              </span>
            </div>
            <p className="text-[11px] text-[#b8860b] mt-5 tracking-wider">出勤・在籍を見る →</p>
          </Link>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PRIMARY_AREAS.filter((a) => a.href !== FLAGSHIP_AREA.href).map((area) => {
              const coming = isComingSoon(area)
              return (
                <Link
                  key={area.href}
                  href={area.href}
                  aria-label={`${area.label}${coming ? '（準備中）' : ''}`}
                  className={`relative overflow-hidden bg-white rounded-xl p-5 transition shadow-sm hover:shadow-md ${
                    coming
                      ? 'border border-[#b8860b]/45 ring-1 ring-[#b8860b]/10'
                      : 'border border-[#b8860b]/20'
                  }`}
                >
                  {coming ? (
                    <span
                      className="pointer-events-none absolute -right-10 top-5 w-40 rotate-45 bg-gradient-to-r from-[#b8860b] to-[#d4a84b] py-1 text-center text-[9px] font-bold tracking-[0.35em] text-white shadow-sm"
                      aria-hidden
                    >
                      COMING SOON
                    </span>
                  ) : null}
                  <p className="text-[10px] text-[#b8860b] tracking-[0.3em] mb-2" style={{ fontFamily: serif }}>
                    {coming ? 'NEXT OPEN' : 'AREA'}
                  </p>
                  <p className="text-base font-medium tracking-wider text-[#1c1917]" style={{ fontFamily: serif }}>
                    {area.label}
                    {coming ? '店' : ''}
                  </p>
                  <p className="text-[11px] text-[#78716c] mt-2 tracking-wider">{area.shortDesc}</p>
                  <p className="text-[11px] text-[#b8860b] mt-4 tracking-wider">
                    {coming ? '準備状況を見る →' : '見る →'}
                  </p>
                </Link>
              )
            })}
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/schedule"
              className="inline-block border border-[#b8860b]/30 text-[#b8860b] text-xs px-8 py-3 tracking-[0.15em] hover:bg-[#b8860b]/5 transition"
            >
              出勤情報（総合）
            </Link>
            <Link
              href={NEXT_OPEN_AREA.href}
              className="inline-block border border-[#b8860b]/30 text-[#b8860b] text-xs px-8 py-3 tracking-[0.15em] hover:bg-[#b8860b]/5 transition"
            >
              千葉店について
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-2xl mx-auto px-4">
          <SectionHeading>写メ日記</SectionHeading>
          {diaries.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                {diaries.map((d) => (
                  <DiaryCard key={d.id} diary={d} />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link
                  href="/diary"
                  className="inline-block border border-[#b8860b]/30 text-[#b8860b] text-xs px-8 py-3 tracking-[0.15em] hover:bg-[#b8860b]/5 transition"
                >
                  すべての写メ日記を見る
                </Link>
              </div>
            </>
          ) : (
            <p className="text-center text-[#a8a29e] text-sm py-8">準備中</p>
          )}
        </div>
      </section>

      <footer className="bg-[#fafaf9] border-t border-[#b8860b]/10">
        <div className="w-full max-w-xs mx-auto px-4 py-16 text-center">
          <p className="text-base text-[#b8860b] tracking-[0.3em] mb-4" style={{ fontFamily: serif }}>
            人妻の蜜
          </p>
          <div className="w-8 h-px bg-[#b8860b]/40 mx-auto mb-6" />
          <div className="text-[#78716c] text-xs space-y-1.5 tracking-wider">
            <p>西船橋本店 · 葛西 · 千葉店準備中</p>
            <p>営業時間: 10:00 - 翌4:00</p>
          </div>
          <p className="text-[11px] text-[#78716c] mt-5">
            <Link href="/system" className="hover:text-[#b8860b] underline-offset-2 hover:underline">
              ご利用案内
            </Link>
          </p>
          <OtherAreaLinks />
          <p className="text-[#a8a29e] text-[10px] mt-10">
            &copy; {new Date().getFullYear()} {brand.name} All Rights Reserved.
          </p>
        </div>
      </footer>
    </main>
  )
}

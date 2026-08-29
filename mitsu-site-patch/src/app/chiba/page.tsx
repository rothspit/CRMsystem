import type { Metadata } from 'next'
import Link from 'next/link'
import OtherAreaLinks from '@/components/OtherAreaLinks'

const serif = "var(--font-noto-serif), 'Noto Serif JP', serif"

export const metadata: Metadata = {
  title: '千葉店（準備中）',
  description:
    '人妻の蜜 千葉店はオープン準備中です。現在は西船橋・葛西・錦糸町エリアにてご案内しています。',
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: 'https://h-mitsu.com/chiba',
  },
  openGraph: {
    title: '人妻の蜜 千葉店（準備中）',
    description: '千葉店オープン準備中。まずは西船橋・葛西・錦糸町をご利用ください。',
    images: [{ url: '/main_mitsu.jpg', width: 1200, height: 630 }],
  },
}

export default function ChibaComingSoonPage() {
  return (
    <main className="min-h-screen bg-white text-[#1c1917] pb-20">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#b8860b]/30">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/" className="text-[#78716c] text-xs tracking-wider hover:text-[#b8860b] transition">
            ← 戻る
          </Link>
          <h1 className="text-base text-[#1c1917] tracking-[0.2em] font-medium" style={{ fontFamily: serif }}>
            千葉店
          </h1>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(184,134,11,0.18), transparent 70%), linear-gradient(180deg, #fffaf2 0%, #ffffff 55%)',
          }}
        />
        <div className="relative max-w-2xl mx-auto px-4 pt-16 pb-12 text-center">
          <p className="inline-block text-[10px] tracking-[0.35em] text-[#8a6a1d] border border-[#b8860b]/35 bg-[#b8860b]/10 px-3 py-1 mb-8">
            COMING SOON
          </p>
          <h2
            className="text-3xl md:text-4xl font-medium tracking-[0.28em] text-[#1c1917] mb-5"
            style={{ fontFamily: serif }}
          >
            千葉店
          </h2>
          <div className="w-12 h-px bg-[#b8860b] mx-auto mb-6" />
          <p className="text-[#78716c] text-sm tracking-wider leading-relaxed max-w-md mx-auto">
            人妻の蜜 千葉店は、ただいまオープン準備中です。
            <br />
            オープン次第、出勤・在籍情報をこちらで公開します。
          </p>
        </div>
      </section>

      <section className="max-w-2xl mx-auto px-4 pb-14">
        <div className="bg-[#fafaf9] border border-[#b8860b]/20 rounded-xl p-6 text-center">
          <p className="text-[10px] text-[#b8860b] tracking-[0.3em] mb-3" style={{ fontFamily: serif }}>
            NOW OPEN
          </p>
          <p className="text-sm text-[#1c1917] tracking-wider mb-6" style={{ fontFamily: serif }}>
            まずはこちらのエリアをご利用ください
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { href: '/nishifuna', label: '西船橋' },
              { href: '/kasai', label: '葛西' },
              { href: '/kinshicho', label: '錦糸町' },
            ].map((area) => (
              <Link
                key={area.href}
                href={area.href}
                className="bg-white border border-[#b8860b]/25 rounded-lg py-4 text-sm tracking-wider text-[#1c1917] hover:border-[#b8860b]/50 hover:text-[#b8860b] transition"
                style={{ fontFamily: serif }}
              >
                {area.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 text-center space-y-4">
          <Link
            href="/system"
            className="inline-block border border-[#b8860b]/30 text-[#b8860b] text-xs px-8 py-3 tracking-[0.15em] hover:bg-[#b8860b]/5 transition"
          >
            ご利用案内を見る
          </Link>
          <OtherAreaLinks />
        </div>
      </section>
    </main>
  )
}

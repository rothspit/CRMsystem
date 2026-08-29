import type { Metadata } from 'next'
import Link from 'next/link'
import { HITOMITSU_PHONE } from '@/lib/brand/hitomitsu-phone'
import OtherAreaLinks from '@/components/OtherAreaLinks'

const serif = "var(--font-noto-serif), 'Noto Serif JP', serif"
const PHONE_DISPLAY = '050-1748-7999'
const PHONE_TEL = HITOMITSU_PHONE

export const metadata: Metadata = {
  title: 'ご利用案内・料金の目安',
  description:
    '人妻の蜜のご利用の流れ、料金の目安、よくある質問。西船橋・葛西・錦糸町エリアの人妻・熟女デリヘル。',
  alternates: {
    canonical: 'https://h-mitsu.com/system',
  },
  openGraph: {
    title: 'ご利用案内・料金の目安 | 人妻の蜜',
    description: 'ご利用の流れ・料金の目安・FAQ。お電話一本でスムーズにご案内します。',
    images: [{ url: '/main_mitsu.jpg', width: 1200, height: 630 }],
  },
}

const FLOW = [
  {
    step: '01',
    title: 'お電話またはWEB予約',
    body: 'ご希望のエリア・時間・コースをお伝えください。会員の方はWEB予約もご利用いただけます。',
  },
  {
    step: '02',
    title: 'キャストのご案内',
    body: '出勤状況を確認し、ご希望に合うキャストをご提案します。指名・おまかせどちらもOKです。',
  },
  {
    step: '03',
    title: '場所の確認',
    body: 'ホテルまたはご自宅へお伺いします。最寄り駅やホテル名が分かるとスムーズです。',
  },
  {
    step: '04',
    title: 'ご対面・サービス',
    body: 'キャスト到着後、コース時間いっぱいリラックスしてお過ごしください。',
  },
] as const

const FAQ = [
  {
    q: '初めてでも大丈夫ですか？',
    a: 'はい。スタッフが電話で丁寧にご案内します。分からない点はそのままお尋ねください。',
  },
  {
    q: '料金はいくらですか？',
    a: 'コース料金はキャストのクラスにより異なります。詳細は各キャストのプロフィール、またはお電話でご確認ください。交通費はエリアにより別途かかる場合があります。',
  },
  {
    q: 'クレジットカードは使えますか？',
    a: '対応状況は時期により異なります。お電話の際に「カード希望」とお伝えいただければ、その時点の対応をご案内します。',
  },
  {
    q: 'どのくらいで来てもらえますか？',
    a: '西船橋本店・葛西周辺であれば、出勤状況により短時間でのご案内が可能な場合があります。最新の出勤は各エリアページでご確認ください。',
  },
  {
    q: '領収書は発行できますか？',
    a: 'はい。店名が分からない形での発行にも対応しています。ご予約時にお申し付けください。',
  },
] as const

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-center mb-8">
      <h2 className="text-sm tracking-[0.2em] text-[#1c1917] mb-3" style={{ fontFamily: serif }}>
        {children}
      </h2>
      <div className="w-10 h-px bg-[#b8860b] mx-auto" />
    </div>
  )
}

export default function SystemPage() {
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }

  return (
    <main className="min-h-screen bg-white text-[#1c1917] pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#b8860b]/30">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/" className="text-[#78716c] text-xs tracking-wider hover:text-[#b8860b] transition">
            ← 戻る
          </Link>
          <h1 className="text-base text-[#1c1917] tracking-[0.2em] font-medium" style={{ fontFamily: serif }}>
            ご利用案内
          </h1>
        </div>
      </header>

      <section className="py-14 px-4 text-center">
        <p className="text-[#b8860b] text-[10px] tracking-[0.5em] mb-6 uppercase">How to use</p>
        <h2 className="text-2xl tracking-[0.25em] text-[#1c1917] mb-4" style={{ fontFamily: serif }}>
          ご利用案内
        </h2>
        <div className="w-12 h-px bg-[#b8860b] mx-auto mb-6" />
          <p className="text-[#78716c] text-sm tracking-wider leading-relaxed max-w-md mx-auto">
            人妻の蜜は西船橋本店を拠点に、葛西エリアへ展開するデリバリーヘルスです。
            <br />
            千葉店もオープン準備中。お電話一本でご案内します。
          </p>
      </section>

      <section className="px-4 pb-14">
        <div className="max-w-2xl mx-auto">
          <SectionHeading>ご利用の流れ</SectionHeading>
          <ol className="space-y-4">
            {FLOW.map((item) => (
              <li
                key={item.step}
                className="bg-[#fafaf9] border border-[#b8860b]/15 rounded-xl p-5 flex gap-4"
              >
                <span
                  className="shrink-0 text-[#b8860b] text-sm tracking-wider font-medium"
                  style={{ fontFamily: serif }}
                >
                  {item.step}
                </span>
                <div>
                  <p className="text-sm text-[#1c1917] tracking-wider font-medium mb-1.5">{item.title}</p>
                  <p className="text-[12px] text-[#78716c] leading-relaxed tracking-wider">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-4 pb-14 bg-[#fafaf9]">
        <div className="max-w-2xl mx-auto py-14">
          <SectionHeading>営業・基本情報</SectionHeading>
          <dl className="bg-white border border-[#b8860b]/15 rounded-xl divide-y divide-[#e7e5e4]">
            {[
              ['営業時間', '10:00 〜 翌4:00（年中無休）'],
              ['対応エリア', '西船橋本店・葛西（千葉店準備中／幕張・市川へも出張可）'],
              ['電話予約', PHONE_DISPLAY],
              ['受付', '電話 / WEB予約（会員） / サイトからの予約フォーム'],
            ].map(([dt, dd]) => (
              <div key={dt} className="px-5 py-4 flex flex-col sm:flex-row sm:gap-6">
                <dt className="text-[11px] text-[#b8860b] tracking-wider shrink-0 sm:w-28">{dt}</dt>
                <dd className="text-sm text-[#1c1917] tracking-wider mt-1 sm:mt-0">{dd}</dd>
              </div>
            ))}
          </dl>
          <p className="text-center text-[11px] text-[#a8a29e] mt-4 tracking-wider">
            ※ キャスト別のコース料金・オプションは各プロフィール、またはお電話でご確認ください。
          </p>
          <div className="mt-8 text-center">
            <a
              href={`tel:${PHONE_TEL}`}
              className="inline-block bg-[#b8860b] text-white text-xs px-10 py-3.5 tracking-[0.2em] hover:bg-[#a07508] transition"
            >
              ☎ {PHONE_DISPLAY} に電話する
            </a>
          </div>
        </div>
      </section>

      <section className="px-4 py-14">
        <div className="max-w-2xl mx-auto">
          <SectionHeading>よくある質問</SectionHeading>
          <div className="space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group bg-white border border-[#b8860b]/15 rounded-xl open:shadow-sm"
              >
                <summary className="cursor-pointer list-none px-5 py-4 text-sm text-[#1c1917] tracking-wider flex items-center justify-between gap-3">
                  <span>{item.q}</span>
                  <span className="text-[#b8860b] text-lg leading-none group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="px-5 pb-4 text-[12px] text-[#78716c] leading-relaxed tracking-wider border-t border-[#f5f5f4] pt-3">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-10">
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <Link
            href="/nishifuna"
            className="inline-block border border-[#b8860b]/30 text-[#b8860b] text-xs px-8 py-3 tracking-[0.15em] hover:bg-[#b8860b]/5 transition"
          >
            西船橋の出勤を見る
          </Link>
          <OtherAreaLinks />
        </div>
      </section>
    </main>
  )
}

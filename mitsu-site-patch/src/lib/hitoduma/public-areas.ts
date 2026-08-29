/**
 * 公式サイトの公開エリア構成（見た目・導線の正本）
 *
 * CRM の stores.code とは別レイヤ。
 * 千葉店オープン時は NEXT_OPEN.status を 'open' にし、
 * hitoduma-store / resolve-hitoduma-store / CtaBar に code を足す。
 */

export type PublicAreaStatus = 'open' | 'coming_soon' | 'legacy'

export type PublicArea = {
  href: '/nishifuna' | '/kasai' | '/chiba' | '/kinshicho' | '/makuhari' | '/ichikawa'
  label: string
  shortDesc: string
  status: PublicAreaStatus
  /** トップのメイン枠に出すか */
  primary: boolean
}

/** 本店 */
export const FLAGSHIP_AREA: PublicArea = {
  href: '/nishifuna',
  label: '西船橋',
  shortDesc: '本店。出勤・在籍の基準エリア',
  status: 'open',
  primary: true,
}

/** 展開中エリア（オマケではなく正規の2号だが、トップでは本店の次） */
export const SECONDARY_AREAS: PublicArea[] = [
  {
    href: '/kasai',
    label: '葛西',
    shortDesc: '葛西エリアへの出張・ご案内',
    status: 'open',
    primary: true,
  },
]

/**
 * 次のオープン枠（旧・錦糸町プレオープンの代わり）
 * オープン後: status を 'open' に変更し、CRM code を接続する
 */
export const NEXT_OPEN_AREA: PublicArea = {
  href: '/chiba',
  label: '千葉',
  shortDesc: '千葉店オープン準備中',
  status: 'coming_soon',
  primary: true,
}

/** メインタブ・トップ3枠（順序固定） */
export const PRIMARY_AREAS: PublicArea[] = [FLAGSHIP_AREA, ...SECONDARY_AREAS, NEXT_OPEN_AREA]

/** フッター等のサブリンク（メインから外したエリア） */
export const SECONDARY_LINK_AREAS: PublicArea[] = [
  {
    href: '/kinshicho',
    label: '錦糸町',
    shortDesc: '錦糸町エリア',
    status: 'legacy',
    primary: false,
  },
  {
    href: '/makuhari',
    label: '幕張',
    shortDesc: '幕張エリア',
    status: 'open',
    primary: false,
  },
  {
    href: '/ichikawa',
    label: '市川',
    shortDesc: '市川エリア',
    status: 'open',
    primary: false,
  },
]

export function isComingSoon(area: PublicArea): boolean {
  return area.status === 'coming_soon'
}

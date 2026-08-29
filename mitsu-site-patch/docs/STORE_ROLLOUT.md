# 店舗オープンの仕組み（西船橋本店 → 葛西 → 千葉）

## 公開導線の正本

`src/lib/hitoduma/public-areas.ts`

| 枠 | いま | オープン後 |
|----|------|------------|
| 本店 | 西船橋 | そのまま |
| 展開 | 葛西 | そのまま |
| 次枠 | 千葉 `coming_soon` | `status: 'open'` に変更 |
| サブ | 錦糸町・幕張・市川 | 必要なら整理 |

## 千葉店を本オープンする手順

1. CRM `stores` に行追加（例: `code = hmitsu_chiba`）
2. `src/lib/hitoduma/hitoduma-store.ts` の `HITODUMA_PAGE_TO_STORE_CODE.chiba` を追加
3. `src/lib/crm/resolve-hitoduma-store.ts` に同じ code → store_id
4. `public-areas.ts` の `NEXT_OPEN_AREA.status` を `'open'` に
5. `/chiba` を coming-soon から nishifuna 型の通常ページへ差し替え
6. `CtaBar` の `RESERVE_STORES` に千葉を追加
7. メタ文言・sitemap 優先度を最終確認

錦糸町ページ（`/kinshicho`）は URL 互換のため残し、メイン導線からは外済み。

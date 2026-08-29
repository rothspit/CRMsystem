# 人妻の蜜公式サイト改善（handoff）

このクラウド環境は `rothspit/CRMsystem` のみ書き込み可能だったため、
実装本体は `rothspit/mitsu` 向けパッチとして同梱しています。

## 内容

1. **アクセス分析（GA4）**
   - `NEXT_PUBLIC_GA_MEASUREMENT_ID` 設定時のみ計測
   - ページビュー + CTA（電話 / 予約開く / 会員ログイン / 予約送信）
   - 手順は `docs/ANALYTICS.md`

2. **公式サイト充実**
   - `/system` ご利用案内・FAQ
   - `/chiba` 千葉店 COMING SOON（CRM店舗作成前の受け皿）
   - トップに千葉店導線・ご利用案内リンク
   - OG画像の localhost 崩れを `metadataBase` で修正

## PCでの適用手順

```bash
cd /path/to/mitsu
git checkout -b cursor/mitsu-site-analytics-enrich-5594
git apply /path/to/mitsu-site-analytics-enrich-5594.patch
# またはこのフォルダの差分を手動マージ
git add -A && git commit -m "Enrich h-mitsu official site with GA4 and guide pages."
git push -u origin HEAD
```

## デプロイ後にやること

1. Vercel（mitsu）に `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXX` を追加
2. 再デプロイ
3. GA リアルタイムで h-mitsu.com を確認

## 千葉店の本実装（PC復帰後）

- CRM に `stores` 行（例: `hmitsu_chiba`）を作成
- `src/lib/hitoduma/hitoduma-store.ts` / `resolve-hitoduma-store.ts` に code 追加
- `/chiba` を coming-soon から通常エリアページ（nishifuna 型）へ差し替え
- CtaBar の `RESERVE_STORES` に千葉を追加

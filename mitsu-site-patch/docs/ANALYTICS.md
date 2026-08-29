# 公式サイト アクセス分析（GA4）

## いま入っているもの

- `NEXT_PUBLIC_GA_MEASUREMENT_ID` が設定されているときだけ GA4 を読み込む
- App Router のページ遷移で `page_view` を送信
- 下部 CTA のイベント:
  - `cta_click`（`phone` / `reserve_open` / `membership_login`）
  - `generate_lead`（予約フォーム送信成功）

## 有効化手順（約2分）

1. [Google Analytics](https://analytics.google.com/) でプロパティ作成（または既存）
2. データストリーム「ウェブ」→ 測定ID（`G-XXXXXXXX`）をコピー
3. Vercel の `mitsu` プロジェクト → Settings → Environment Variables
4. `NEXT_PUBLIC_GA_MEASUREMENT_ID` = `G-XXXXXXXX` を Production に追加
5. 再デプロイ（この PR マージ後、または Redeploy）
6. リアルタイムレポートで `h-mitsu.com` を開いて確認

## おすすめの見方

- リアルタイム: 計測が動いているか
- 集客 > トラフィック獲得: どの経路から来ているか
- イベント: `cta_click` / `generate_lead` の店舗別内訳（`store` パラメータ）
- ページとスクリーン: `/nishifuna` `/kasai` `/kinshicho` `/chiba` `/system` の比較

## 補足

- ID 未設定時はスクリプトを出さない（開発環境は静かなまま）
- OG 画像は `metadataBase: https://h-mitsu.com` で絶対URL化済み（以前の localhost 崩れを修正）

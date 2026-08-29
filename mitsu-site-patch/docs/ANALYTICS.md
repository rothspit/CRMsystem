# 公式サイト アクセス分析（GA4）

## いま入っているもの

- `NEXT_PUBLIC_GA_MEASUREMENT_ID` が設定されているときだけ GA4 を読み込む
- App Router のページ遷移で `page_view` を送信
- 下部 CTA のイベント:
  - `cta_click`（`phone` / `reserve_open` / `membership_login`）
  - `generate_lead`（予約フォーム送信成功）

## 有効化手順（VPS）

本番 `h-mitsu.com` は Vercel ではなく VPS（nginx + Next.js）です。  
デプロイは GitHub Actions → SSH → `/root/mitsu/deploy.sh`。

1. [Google Analytics](https://analytics.google.com/) で測定ID（`G-XXXXXXXX`）を取得
2. VPS 上の環境変数に追加（例: `/root/mitsu/.env` や deploy が読む `.env.production`）
   ```bash
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXX
   ```
3. `main` へマージして自動デプロイ、または VPS で既存の `deploy.sh` を実行
4. GA のリアルタイムレポートで `h-mitsu.com` を開いて確認

※ `NEXT_PUBLIC_*` はビルド時に埋め込まれるため、**環境変数を変えたら再ビルドが必要**です。

## おすすめの見方

- リアルタイム: 計測が動いているか
- 集客 > トラフィック獲得: どの経路から来ているか
- イベント: `cta_click` / `generate_lead` の店舗別内訳（`store` パラメータ）
- ページとスクリーン: `/nishifuna` `/kasai` `/kinshicho` `/chiba` `/system` の比較

## 補足

- ID 未設定時はスクリプトを出さない（開発環境は静かなまま）
- OG 画像は `metadataBase: https://h-mitsu.com` で絶対URL化済み（以前の localhost 崩れを修正）
- 旧 `mitsu-two.vercel.app` は残っていても本番ではないので、契約切れなら放置／DNS整理でOK

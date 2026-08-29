# 人妻の蜜 — オフィシャルポータル (MVP)

千葉店オープンを見据えたマルチ店舗ポータル。写メ日記はヘブン転送受信で運用する前提。

## 起動

```bash
cd portal
npm install
npm run dev
```

http://localhost:3000

## ページ

| URL | 内容 |
|-----|------|
| `/` | ブランドTOP（店舗CTA + 日記最新） |
| `/stores` | 店舗一覧 |
| `/stores/shibuya` `/stores/chiba` | 店舗TOP（在籍・日記・料金・アクセス） |
| `/cast/[id]` | 在籍詳細 + その子の日記 |
| `/diary` | 写メ日記一覧（店舗フィルタ） |
| `/diary/[id]` | 日記詳細 |
| `/recruit` | 求人 |
| `/news` | お知らせ |

## 写メ日記（ヘブン転送）

自前投稿UIは当面なし。ヘブンの「他サイトへの同時投稿」メールを受信して公開。

1. 在籍ごとに投稿用アドレスを発行（シード: `diary+misaki` など）
2. ヘブン管理画面 → 在籍プロフィール → 「他サイトへの同時投稿」に登録
3. 在籍のメールアドレスがヘブン側に登録済みであること
4. メール受信サービス（Mailgun / SendGrid Inbound 等）から webhook
5. **逆転送（ポータル→ヘブン）は設定しない**（重複防止）

### 受信 API

`POST /api/diary/inbound`

```bash
curl -X POST http://localhost:3000/api/diary/inbound \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "diary+misaki@your-domain.com",
    "subject": "今日の出勤",
    "text": "こんにちは、美咲です。",
    "secret": "optional"
  }'
```

環境変数 `DIARY_INBOUND_SECRET` を設定すると `secret` 必須。

受信データは `portal/data/diaries.json` に追記（ローカルMVP用。本番はDBへ置換）。

## データ

- `src/lib/seed.ts` — 店舗・在籍・お知らせ・初期日記
- `src/lib/types.ts` — 型定義
- `data/diaries.json` — 実行時の日記ストア（初回起動時にシードから生成）

## ワイヤー

静的ワイヤー（参考）はリポジトリ直下 `portal-wireframe/` にあります。

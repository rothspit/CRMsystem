# 人妻の蜜 — オフィシャルポータル (MVP)

千葉店オープンを見据えたマルチ店舗ポータル。店舗の正本は西船橋（本店）／葛西／千葉。錦糸町はフッター互換。

写メ日記はヘブンの同時投稿を受けるだけ。ヘブン側を操作する実装は持たない。詳細はリポジトリ直下の `CONCEPT.md`。

## 起動

```bash
cd portal
npm install
npm run dev
```

http://localhost:3000

受信振り分けの確認:

```bash
npm run test:inbound
```

## ページ

| URL | 内容 |
|-----|------|
| `/` | ブランドTOP（西船橋を大きく、葛西・千葉） |
| `/stores` | 店舗一覧（本店＋展開＋次枠） |
| `/stores/nishifuna` `/stores/kasai` `/stores/chiba` | 店舗TOP |
| `/stores/kinshicho` | 錦糸町（フッターから） |
| `/cast/[id]` | 在籍詳細 + その子の日記 |
| `/diary` | 写メ日記一覧（店舗フィルタ） |
| `/diary/[id]` | 日記詳細 |
| `/recruit` | 求人 |
| `/news` | お知らせ |

`/stores/shibuya` は西船橋へリダイレクト（旧プレースホルダ）。

## 写メ日記

子はヘブンに書く。この業界の同時投稿でメールが飛ぶ。ポータルはその受け口。

- 投稿UIなし
- ポータル→ヘブンは出さない
- ヘブン管理画面を触るコードは置かない
- 店舗が同時投稿先に受信アドレスを足すのはいつもの運用

### 受信 API

`POST /api/diary/inbound`

```bash
curl -X POST http://localhost:3000/api/diary/inbound \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "diary@your-domain.com",
    "from": "美咲 <noreply@cityheaven.net>",
    "subject": "今日の出勤",
    "text": "こんにちは、美咲です。"
  }'
```

源氏名が From / 件名 / 本文にあれば店舗共通アドレスでも振り分ける。`diary+kasai` のような plus はポータル側の便宜。

環境変数 `DIARY_INBOUND_SECRET` を設定すると `secret` 必須。

受信データは `portal/data/diaries.json` に追記（ローカルMVP。本番はDBへ）。

## データ

- `src/lib/seed.ts` — 店舗・在籍・お知らせ・初期日記
- `src/lib/types.ts` — 型定義
- `data/diaries.json` — 実行時の日記ストア

# 人妻の蜜 — ポータル仮ワイヤー

ブラウザで `index.html` を開いて確認。店舗と日記の方針は `../CONCEPT.md`。

## ページ

| ファイル | URLイメージ | 中身 |
|---------|-------------|------|
| `index.html` | `/` | ブランドTOP＋本店を大きく＋葛西／千葉 |
| `stores.html` | `/stores` | 店舗一覧 |
| `store-nishifuna.html` | `/stores/nishifuna` | 西船橋店（本店） |
| `store-kasai.html` | `/stores/kasai` | 葛西店 |
| `store-chiba.html` | `/stores/chiba` | 千葉店（COMING SOON・住所なし） |
| `cast.html` | `/cast/[id]` | 在籍詳細＋その子の日記 |
| `diary.html` | `/diary` | 写メ日記一覧 |
| `diary-detail.html` | `/diary/[id]` | 日記詳細 |
| `recruit.html` | `/recruit` | 求人 |
| `news.html` | `/news` | お知らせ |

錦糸町はワイヤーの主導線に出さない（フッター互換はアプリ側）。

## 写メ日記

ヘブンの同時投稿が入口。ポータルに投稿UIは作らない。ヘブン側を触る実装もない。

1. 子がヘブンに写メ日記を書く（今までどおり）
2. 店舗の同時投稿先にポータルの受信アドレスがある（いつもの運用）
3. メールをパースして公開
4. 逆向き（ポータル→ヘブン）はしない

## 進め方

1. **今**: 枠と導線（このワイヤー）＋動く MVP（`../portal`）
2. **次**: 実写真・葛西TEL・千葉オープン情報
3. **その後**: 予約・出勤・CRM連携

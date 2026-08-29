# 人妻の蜜 — ポータル仮ワイヤー v0

ブラウザで `index.html` を開いて確認。

## ページ

| ファイル | URLイメージ | 中身 |
|---------|-------------|------|
| `index.html` | `/` | ブランドTOP＋店舗CTA＋日記最新 |
| `stores.html` | `/stores` | 店舗一覧 |
| `store-shibuya.html` | `/stores/shibuya` | 渋谷店（在籍・日記・料金・アクセス） |
| `store-chiba.html` | `/stores/chiba` | 千葉店（同型） |
| `cast.html` | `/cast/[id]` | 在籍詳細＋その子の日記 |
| `diary.html` | `/diary` | 写メ日記一覧（店舗フィルタ） |
| `diary-detail.html` | `/diary/[id]` | 日記詳細 |
| `recruit.html` | `/recruit` | 求人（横断） |
| `news.html` | `/news` | お知らせ |

## 写メ日記（ヘブン転送）

当面は自前投稿UIをつくらず、ヘブンの「他サイトへの同時投稿」メール転送だけで回す。

1. 在籍ごとに投稿用メールアドレスを発行（例: `diary+{castId}@…`）
2. ヘブン管理画面 → 在籍プロフィール → 「他サイトへの同時投稿」に登録
3. 在籍のメールアドレスがヘブン側に登録済みであること（未登録だと同時投稿されない）
4. 受信メールをパース → `Diary` として保存・公開
5. **逆転送（ポータル→ヘブン）は設定しない**（ループ・重複防止）

### 置き場所

- `/diary` … 全店横断
- 店舗TOP … その店の在籍分
- 在籍詳細 … その子の最新

### データ（仮）

- Diary: castId, storeId, title, body, images[], postedAt, source=`heaven`, status
- Cast: inboundEmail（投稿用アドレス）

## 進め方（仮 → 充実）

1. **今**: 枠と導線（このワイヤー）
2. **次**: 実写真・料金・住所・TEL
3. **日記**: メール受信→パース→公開
4. **その後**: 予約・出勤・CRM連携

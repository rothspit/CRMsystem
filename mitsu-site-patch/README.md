# 人妻の蜜公式サイト改善（handoff）

## 方針

- **西船橋 = 本店**
- **葛西 = 展開エリア**
- **千葉 = 次のオープン枠**（旧・錦糸町プレオープンの代わり）
- 錦糸町はページ残し・メイン導線から外す

公開導線の正本: `src/lib/hitoduma/public-areas.ts`  
千葉本オープン手順: `docs/STORE_ROLLOUT.md`

## 含まれる内容

1. GA4（VPS `.env` の `NEXT_PUBLIC_GA_MEASUREMENT_ID`）
2. `/system` ご利用案内・FAQ
3. `/chiba` COMING SOON
4. トップ再構成（本店を大きく、葛西＋千葉）
5. ナビを 西船橋 / 葛西 / 千葉 に変更

## 適用

```bash
cd /path/to/mitsu
git checkout -b cursor/mitsu-site-analytics-enrich-5594
git apply mitsu-site-analytics-enrich-5594.patch
git push -u origin HEAD
# main マージ → Actions で VPS デプロイ
```

本番は Vercel ではなく VPS。詳細は `docs/ANALYTICS.md`。

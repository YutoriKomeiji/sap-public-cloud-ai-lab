# 第4巻：財務会計・管理会計 — 実務教材

『SAP Cloud × AI コンサル実務の虎の巻 第4巻』対応。新人SAP導入コンサルタント・SE向けの架空案件教材です。SAP公式教材ではありません。

## 使い方

1. [設計・検収ワークシート](design-workbook.md)で顧客への質問と設定・テスト仕様を作ります。
2. 下表のJSONを、顧客回答・承認済み方針・対象環境と一緒にAIへ渡します。
3. [FIN-E2E-01](fin-e2e-01/README.md)の架空データで、Node.jsの `node fin-e2e-01/validate.mjs` を実行します。外部パッケージ不要です。
4. 独立した期待値と観測結果を比較し、未解決の例外・担当・再開条件を記入します。

| 学習テーマ | AI向け実務知識 |
| --- | --- |
| 購買会計 | [V04-AP-MATCH](units/V04-AP-MATCH.json) |
| 月次決算 | [V04-CLOSE](units/V04-CLOSE.json) |
| 債権・入金消込 | [V04-AR-CLEAR](units/V04-AR-CLEAR.json) |
| 固定資産・投資管理 | [V04-ASSET](units/V04-ASSET.json) |
| 原価センタ・配賦 | [V04-CO-ALLOC](units/V04-CO-ALLOC.json) |
| 資金管理 | [V04-CASH](units/V04-CASH.json) |
| 統合検収 | [V04-FIN-E2E](units/V04-FIN-E2E.json) |

[公式参照資料](sources.md)。数値は架空であり、SAPの会計処理や税務を再現したものではありません。個別環境の設定・権限は別途確認してください。実SAP検証・独立AI比較は未実施です。

自作実行コードはMIT、自作補助教材はCC BY 4.0。第三者資料・商標・Zenn書籍本文・表紙には適用しません。

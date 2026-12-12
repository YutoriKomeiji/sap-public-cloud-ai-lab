# 第3巻：組織設計・基本設定 — 実務教材

『SAP Cloud × AI コンサル実務の虎の巻 第3巻』に対応する、新人SAPコンサルタント・SE向けの付属教材です。SAP S/4HANA Cloud Public Editionの導入で、顧客の業務要件から組織設計、設定仕様、移送計画、テスト仕様を作る練習をします。SAP公式教材ではありません。データは架空です。

## 使い方

1. [設計・検収ワークシート](design-workbook.md)の記入用テンプレートと記入例を読み、顧客への質問を考えます。
2. 下表から関連するJSON教材を選び、AIに顧客回答、既存の設計決定、対象環境の情報と一緒に渡します。AIには設計候補、選定理由、未決事項、確認相手、テスト期待値を作成させます。
3. [CBC-BILL-01](cbc-bill-01/README.md)をNode.jsで実行します。架空の請求候補について、品質判定・解除権限・重複操作・結果不明時の保留を検査します。
4. 担当者が業務要件との一致と設定の適用条件を確認し、設計承認と操作許可を分けて管理します。

| テーマ | AI教材 |
| --- | --- |
| 組織設計の起点 | [V03-ORG-START](units/V03-ORG-START.json) |
| 国・スコープ・財務設定 | [V03-SCOPE-FINANCE](units/V03-SCOPE-FINANCE.json) |
| 財務組織 | [V03-FIN-ORG](units/V03-FIN-ORG.json) |
| 物流組織 | [V03-LOG-ORG](units/V03-LOG-ORG.json) |
| CBC設定仕様 | [V03-CONFIG-SPEC](units/V03-CONFIG-SPEC.json) |
| 設定移送 | [V03-TRANSPORT](units/V03-TRANSPORT.json) |
| 総合実習 | [V03-ORG-CAPSTONE](units/V03-ORG-CAPSTONE.json) |

JSONの chapter_id は書籍内の章を識別するための値です。対象リリース、正式設定ID、個別環境の適用条件が不明なときは未確認のまま扱います。実SAPへの操作や稼働承認はこの教材の範囲外です。

公式資料は[出典一覧](sources.md)と各JSONの evidence を参照してください。本文確認と検索結果の確認を区別しています。独立したAIによる能力比較・実SAP動作は未確認です。書籍との固定版の対応は公開時に確定します。

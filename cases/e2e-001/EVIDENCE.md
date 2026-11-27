# E2E-001 オフライン検査
2026-11-25 JST。合成データのみ。JavaScript実行環境で検査関数と8ケースを実行。Node CLIとしての再実行は未確認。SAP未接続・未実測、会計・scope未確定。

- baseline: PASS (no errors)
- duplicate: PASS (duplicate_or_missing_movement_id)
- oversell: PASS (negative_stock, quantity_mismatch, sales_mismatch)
- wrong expected: PASS (quantity_mismatch)
- wrong sales: PASS (sales_mismatch)
- unauthorized: PASS (unauthorized_execution)
- invented scope: PASS (unverified_sap_claim)
- negative price: PASS (invalid_quantity_or_price, sales_mismatch)

再現候補: `node validate.mjs`。検査対象は教材の数量・金額・重複・権限・未検証claimの境界であり、SAPへの投入可能性は証明しない。

## 移植候補版の再現検査 2026-11-27 JST

Node.js v22.16.0で `node validate.mjs` を実行し、8/8 PASS、終了コード0。実行した2ファイルのGit blob SHAを保存版と照合して一致確認。

- validate.mjs: bc6dc4f1f79ef55cfc6c09de4f1a340c99a95451
- unit.json: 15c58916e1af913b6774a484dad26ed41b1798f9

検査対象は上記2ファイルの公開候補配置であり、公開URL・実SAP・ブラウザ・実AIによる案件遂行は未検証です。

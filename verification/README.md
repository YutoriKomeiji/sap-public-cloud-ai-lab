# 検証状況 — 2026-12-18 JST

対象は [公開済みV01〜V03の固定コミット](https://github.com/YutoriKomeiji/sap-public-cloud-ai-lab/tree/481c063bb20aa731142cd11a09d5e02d17515963) の取得ファイル。実行対象をGit blobで照合し、Node.js v24.24.0 と Python 3.12.16 で再実行した。以下は著者側のオフライン検査であり、第三者監査ではない。

| 対象 | 検査結果 |
|---|---:|
| 第1巻 合成E2E・決定・並行成果物・Fit・見積・IF・承認・SQLite・実行契約 | 101/101 |
| 第2巻 FIELD-MAP-01 | 16/16 |
| 第3巻 CBC-BILL-01 | 8/8 |
| 合計（11スイート） | 125/125 |

ローカル用と公開用モックHTMLのバイト一致も確認。検査数はコード内の明示的なアサーション数であり、独立した業務シナリオ数やSAP機能数ではない。詳細は [実行ログ](local-v01-v03.json)。テスト内容はスクリプトから確認できる。

## 同じ検査を再現する

リポジトリを取得し、ルートで実行する。

```sh
python3 scripts/test_verify_labs.py
python3 scripts/verify_labs.py --report lab-results.json
```

Node.js と Python 3 が必要。追加パッケージ・SAP接続・外部AI契約は不要。欠落、終了コード異常、期待検査数不足、偽の合格表示を失敗とする。既存CLIとは別に検査器の5テストを実行し、隔離したコピーからV02 fixtureを除いた場合に非ゼロ終了することを確認した。

| 評価層 | 現在の証拠 |
|---|---|
| 合成CLI・数量・契約・例外 | PASS（上記） |
| HTML同一性 | PASS（GUI操作ではない） |
| GitHub Actions上の一括検査 | NOT_RUN（この記録時点） |
| Playwrightブラウザ統合 | 今回NOT_RUN |
| 実AIによる直接操作・独立比較 | NOT_RUN |
| SAP実機・正式設定・権限・会計効果 | NOT_VALIDATED |

実SAPの導入可否・工数削減・専門家不要を証明するものではない。未検証範囲を区別したうえで、追加の検証方法を用意する。

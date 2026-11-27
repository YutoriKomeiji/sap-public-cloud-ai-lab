# E2E-001 ローカルブラウザ実習（初期版）

SAP製品ではない合成データ専用の教材。外部通信・実SAP操作・複数セッション同期は行わない。単一タブのsessionStorageを利用するので、永続業務データや実際の認可機構の代用にしない。

## 起動
Python 3が使用できるローカルPCでこのlabディレクトリに移動し、`python -m http.server 8765 --bind 127.0.0.1` を実行。ブラウザで http://127.0.0.1:8765/mock.html を開く。管理者ポリシー等で接続不可なら管理者が許可した実行環境で検証する。回避操作を行わない。

## 操作例
| ID | 操作 | 期待リビジョン | 数量 | 単価 |
|---|---|---:|---:|---:|
| CFG-001 | 設定 | 0 | 0 | 0 |
| GR-001 | 入庫 | 1 | 10 | 0 |
| GI-001 | 出庫 | 2 | 3 | 150 |

入庫単価0はモックが在庫数量のみを扱うための入力値です。E2E-001の仕入単価100円という合成業務仮定とは区別し、無償仕入れや実SAPの原価・会計を意味しません。

各操作で内容を確認してモック専用承認欄をチェックし適用。読戻し状態は stock=7, sales=450, revision=3。同じID・同一操作内容の再入力は二重計上しない。異なる内容を同じIDで入力、旧リビジョン、過剰出庫、未承認を拒否する。承認欄は教育用であり、実際の人間承認やセキュリティ境界を保証しない。

## 検証記録 2026-11-25
同じtransition関数をCode Modeで実行し、baseline/idempotent_replay/unapproved/stale/id_conflict/negative_stock/no_config/fractional の8ケースPASS。合成E2Eの最終数量7・販売450円・revision3。検査用HTMLの版一致は確認済み。Playwright Chromiumの file:// およびlocalhost HTTPでの遷移はERR_BLOCKED_BY_ADMINISTRATORのため、GUI操作テストは未実施。制限回避は行わない。
今後の検証: 許可されたLocal Computing環境でPlaywrightの実ブラウザ操作、AIからの接続・操作、再読込時の状態確認を実測する。承認者をモデルから分離する操作契約とSQLite連携の教育用実装は [実行・照合の実習](trusted-executor-exercise.md) を参照する。複数セッション同期と実ブラウザ統合は未検証。実機SAPの実行・互換性は未検証。

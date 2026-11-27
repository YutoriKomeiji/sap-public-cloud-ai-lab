# AI提案・人間承認・実行・照合を一つの経路につなぐ
V01 / E2E-001 / synthetic_only / 2026-11-25

## 読者の到達点
AIの提案をそのまま操作にしない。操作対象、決定版、状態版、数量と価格を明示し、人間が別経路で操作案を確認する。実行前の記録、結果照合、異常停止まで同じ経路にする。既存JavaScriptは論理教材、PythonはSQLiteとブラウザへの接続教材として分ける。

## 先にオフライン検査
labディレクトリで、Python 3を用意し実行する。

```sh
python operation-journal.py
python test-trusted-executor.py
```

標準ライブラリのみ。後者は実SQLiteと偽の操作ポートを組み合わせる。前者11項目、後者17項目。GUI検証ではない。

## GUI実習候補
この発展実習は実ブラウザとの統合未検証のサンプルです。許可済みPCで [ブラウザ準備と制約](browser-journal-exercise.md) を確認してから試してください。GUIが使えなくても上記のオフライン検査と、第02章の画面へのAI提案・人間操作で学習できます。管理環境の制限を迂回しません。

```sh
python human-operated-lab.py
```

表示されるSynthetic instanceとReadbackをAIへ渡し、次のように依頼する。

「架空ERP E2E-001のD-003 revision 1に対し、configure、receipt、issueのうち現在の状態で必要な次の1操作だけを、environment,target,decision_id,decision_revision,id,kind,revision,qty,priceの9キーのJSONで提案してください。承認やブラウザ操作は行わず、判断根拠を別に説明してください。未決D-002/D-004は確定扱いしないでください。」

初期状態の例（targetは今回の表示値に置換）:

```json
{"environment":"synthetic_only","target":"REPLACE_WITH_PRINTED_INSTANCE","decision_id":"D-003","decision_revision":1,"id":"CFG-001","kind":"configure","revision":0,"qty":0,"price":0}
```

人間がJSONを貼り付ける。操作案と期待値を比較し、許可する場合のみ別の入力欄でAPPROVEと入力する。AIは承認入力を代理してはならない。入庫はGR-001、revision 1、qty 10、price 0、出庫はGI-001、revision 2、qty 3、price 150。毎回新しい読戻しを使う。最終期待はrevision 3、在庫7、売上モデル450円。会計・請求の実機検証ではない。

このホストは一人の信頼済み人間が端末とブラウザを所有し、AIは提案のみ行う教育用の手動接続。AIに端末、直接GUI、DB、承認入力、Python関数を自由に操作させると境界を破れるため、そうした構成は禁止。端末のAPPROVEは実組織の認証や電子署名ではない。決定版は実行中固定する。新しいセッションは新しい対象IDと新規DBを作るため、既存の結果不明を解決する手段ではない。未解決ジャーナルと観測を残し、業務判断者へ返す。ブラウザ終了後はsessionStorageが失われる場合がある。

## 反例の期待結果
| 反例 | 期待 |
|---|---|
| AIがapprovedキーを混入 | invalid_plan |
| 対象ID違い、真偽値を整数扱い | invalid_plan |
| 人間が拒否 | human_gate、送信0 |
| 決定版違い | stale_or_unapproved_decision |
| 同一IDの内容変更 | id_conflict |
| 応答消失・効果あり | effect_verified |
| 効果不明・再起動・同じID | result_unknown、再送なし |
| 効果不明・別ID | lane_hold |
| 遅延効果の観測 | effect_verified、追加承認なし（読取のみ） |
| 過去の外部効果が消失 | history_hold |

## 実測証拠
2026-11-25 ローカルPython: operation-journal.py 11/11、test-trusted-executor.py 17/17。SQLite 3.46.1。テスト実行したファイルのGit blobと専用branch読戻し一致:
- operation-journal.py d663f15ae15fa54af1ac57bd88d67fb11fadb51b
- trusted-executor.py 4bb26cd677f6887fa09f6fe6dd5af9255fe070e9
- test-trusted-executor.py cdea59a3a68ad46817feddb5e00744dc00949464
- human-operated-lab.py 旧保存版 6dc0c5a108d91ec8aeb32d8ceb8a45d7a87d31f6。現行配布候補 5b15b7076e5bb75e1a42ae1e6fc691b26de09f0d は未実行。いずれもGUI起動・連結の成功証拠ではない。

## 未完
真正な承認者認証、承認証拠の永続化、独立した強制排他、実行中の権限変更、対象IDの外部状態への永続結合、異常終了後のGUI再接続、並列プロセス・電源断耐性、読戻し証拠の永続保存、AIからの実ツール呼出しは未検証または未実装。ホストが排他・対象と決定の固定を守る前提。実SAPへの適用を保証しない。GUIの実行結果を保証しません。検証済みオフライン経路と区別して扱います。

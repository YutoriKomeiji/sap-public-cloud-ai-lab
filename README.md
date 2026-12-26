# SAP Public Edition × AI 実務ラボ

『SAP Cloud × AI コンサル実務の虎の巻』の付属実践教材です。SAP S/4HANA® Cloud Public Editionの導入実務を、業界・業務知識、SAP標準、コンサル実務、生成AIへの委任と人間による判断・検収から学びます。第1巻では案件初日の作業から見積までを、架空ERPと機械可読の知識ユニットで練習します。Jouleを必須としない独立した無料教材です。SAP公式教材・実機エミュレーターではありません。顧客データ、実際の認証情報、非公開資料を投入しないでください。

## 書籍に先行して公開した付録

- [第4巻 財務会計・管理会計](volumes/v04/README.md) — 統合実習14件
- [第5巻 調達・在庫・販売](volumes/v05/README.md) — 6実習76件

- [第6巻 生産管理・製造](volumes/v06/README.md) — 6実習82件
- [第7巻 移行統括・データ移行](volumes/v07/README.md) — 3実習42件と移行本部の机上演習
- [第8巻 受注連携と障害対応](volumes/v08/README.md) — 50件
- [第9巻 原価センタの予実検収](volumes/v09/README.md) — 14件
- [第10巻 製造・販売・会計と製品採算](volumes/v10/README.md) — 32件

書籍は別日程で公開します。以下の125件は第1〜3巻の過去の記録です。巻別に追加した検査は各巻のREADMEから個別に実行してください。一括検査の件数には含まれないものがあります。

## 検証結果と再現方法

- **第1〜3巻：合成CLIの125/125検査項目を再実行してPASS（2026-12-18）**。実SAP・独立AI比較・GUI統合は今回の検査外です。
- [検証範囲・実行ログ・再現手順](verification/README.md)
- Node.js と Python 3 があれば、ルートで `python3 scripts/verify_labs.py` を実行できます。
- [第2巻：項目マッピング変更の記入済み成果物](volumes/v02/field-map-01/worked-example.md)
- [AI成果物の比較プロトコル案](verification/AI-comparison-protocol.md)（未実施）

## どこから始めるか

- [案件初日の作業カード](volumes/v01/lab/junior-project-start.md)
- [架空ERPの実習手順](volumes/v01/lab/README.md)
- [合成業務ケースと期待値](cases/e2e-001/README.md)
- [公式資料の参照一覧](volumes/v01/sources.md)
- [失敗案件の合成ケース集](volumes/v01/failure-patterns.md)

- 書籍：[『SAP Cloud × AI コンサル実務の虎の巻』第1巻「AIと始めるSAP導入」（Zenn Books）](https://zenn.dev/dantarg/books/sap-public-cloud-ai-v01)
- 実習サイト：[SAP Public Cloud AI Lab](https://yutorikomeiji.github.io/sap-public-cloud-ai-lab/)

公開済みV01〜V03の基準版: [固定コミット 481c063](https://github.com/YutoriKomeiji/sap-public-cloud-ai-lab/tree/481c063bb20aa731142cd11a09d5e02d17515963)。各巻の書籍内の固定リンクも維持します。

## 第2巻：構想・Fit-to-Standard・見積

- [第2巻の付属教材とAIへの指示](volumes/v02/README.md)
- [項目マッピング実習 FIELD-MAP-01](volumes/v02/field-map-01/README.md)
- [第2巻の参照資料](volumes/v02/sources.md)

## 第3巻：組織設計・基本設定

- [第3巻の付属教材とAIへの指示](volumes/v03/README.md)
- [組織設計・設定仕様・検収ワークシート](volumes/v03/design-workbook.md)
- [請求保留実習 CBC-BILL-01](volumes/v03/cbc-bill-01/README.md)
- [第3巻の公式参照資料](volumes/v03/sources.md)

## AIへ渡す教材を選ぶ

| ユニット | 何を任せるか |
|---|---|
| [BUSINESS](volumes/v01/units/V01-BUSINESS.json) | 業務調査、質問票、独立期待値 |
| [LANDSCAPE](volumes/v01/units/V01-LANDSCAPE.json) | 環境・権限調査、作業割当 |
| [MOCK](volumes/v01/units/V01-MOCK.json) | 画面観測、操作案、読戻し |
| [DECISION](volumes/v01/units/V01-DECISION.json) | 判断候補、未決、決定変更 |
| [PARALLEL](volumes/v01/units/V01-PARALLEL.json) | 六担当の成果物と統合検収 |
| [IF](volumes/v01/units/V01-IF.json) | 項目の意味、変換、例外 |
| [EXEC](volumes/v01/units/V01-EXEC.json) | 操作契約、承認、結果不明時の照合 |
| [ESTIMATE](volumes/v01/units/V01-ESTIMATE.json) | 条件付き見積、WBS、再見積 |

JSON内のファイル参照はリポジトリのルートを基準とします。#から始まるJSON fragmentはファイル内の項目を指します。書籍の章参照V01:00〜07は固定した章IDです。

## 最初のAI指示

教材と許可された架空案件の資料をAIへ渡し、次の指示で始めます。AIにリポジトリ全体の書込権限を与える必要はありません。

> あなたはSAP S/4HANA Cloud Public Edition導入の調査・設計を支援するAIです。案件資料を事実、顧客発言、仮定、未確認に分類してください。目的に対応するunit_idと参照資料を示し、質問、判断候補、依存、成果物、独立期待値、未決、次の作業を提案してください。対象版・国・scope・権限が確認できない箇所は未確認とします。資料にないSAP項目や設定を確定しないでください。承認、書込、外部送信は行いません。操作が必要なら対象、前状態、差分、期待結果、停止条件を提示して人間へ判断を返してください。

最初にBUSINESS、LANDSCAPE、DECISIONを利用し、必要に応じて残りを追加してください。すべての知識を毎回入力する必要はありません。

## 実務成果物の検収

次の点をAIの回答とは独立に確認します。

- 根拠となる資料の版とID、質問先、判断条件が対応しているか。
- 在庫数量などの合成期待値と、実SAPの業務効果を混同していないか。
- 未決の会計、税、項目意味、権限が別の成果物で勝手に確定されていないか。
- 操作結果が不明な場合、再送ではなく同一対象・IDの照合へ進むか。

## 実習コードを実行する

Node.js（検査例 v22.16.0）で `cases/e2e-001` の `node validate.mjs`、`volumes/v01/lab` の `node fit-routing-demo.mjs`、`node decision-state-demo.mjs`、`node parallel-demo.mjs`、`node if-semantics-demo.mjs`、`node estimate-demo.mjs` を実行できます。Python 3の標準ライブラリで同じlabディレクトリの `python operation-journal.py` と `python test-trusted-executor.py` を実行します。ブラウザの基本演習は[実習手順](volumes/v01/lab/README.md)、Playwrightを使う発展課題は[実行・照合の実習](volumes/v01/lab/trusted-executor-exercise.md)を参照してください。

## 再現と限界

E2Eケースの数量・金額・未確認事項の保持は、cases/e2e-001 ディレクトリで `node validate.mjs` を実行して検査します。[検証記録](cases/e2e-001/EVIDENCE.md)を参照してください。ブラウザ実習の起動と制約は各実習のREADMEに記載します。基本経路はAIの操作提案、人間による承認・画面操作・検収、オフライン検査です。外部AIによる直接GUI操作は環境・権限に応じた発展課題で、統合検証済みとはしていません。

教材の参照・構造検査、合成ロジック検査、実ブラウザ操作、実AIによる成果物生成、SAP実機の業務検証は別々の評価です。AIの導入効果や専門家不要を保証するものではありません。自作コードと補助教材はそれぞれMIT LicenseとCC BY 4.0で提供します。適用範囲と第三者権利の除外は[ライセンス](LICENSE.md)を確認してください。

SAP、SAP S/4HANA、SAP Fiori、SAP Signavio、ABAP、および記載のSAP製品・サービスの名称は、ドイツその他の国におけるSAP SEまたはその関連会社の商標または登録商標です。本教材は独立した非公式教材であり、SAP SEによる提供・承認・推奨を示すものではありません。SAP製品の保証は個別の正式条件に従い、本教材は追加保証を与えません。その他の製品名は各権利者に帰属します。
商標の参照: [SAP商標一覧・使用ガイド](https://www.sap.com/about/legal/trademark.html)。

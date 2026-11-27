# E2E-001 ブラウザ操作と永続記録
2026-11-25 / synthetic_only / 部品検査段階
## 実行環境
Python 3、Playwright Python。検査環境は Python 3.13、Playwright 1.57.0、SQLite 3.46.1、システムChromium。読者PCでは依存関係とブラウザ導入許可を確認する。公式手順 https://playwright.dev/python/docs/intro 。固定版の依存・対応OS確認は別途行う。
```sh
python -m pip install playwright==1.57.0
python -m playwright install chromium
python operation-journal.py
python browser-port.py
```
labディレクトリで実行する。ブラウザに外部サイトや資格情報を渡さない。ブラウザを利用できない環境ではoperation-journal.pyのみ実行し、GUI検査をPASS扱いしない。
## 実測証拠
- mock.html Git blob 25143525631d7e4f7f1190caf3609ff7cc12ea75。
- browser-port.py Git blob df758726dec968b2212696bba1c60028b91e1378。ローカルと保存後blob一致。py_compile成功。Chromium起動後、page.gotoのループバック遷移がERR_BLOCKED_BY_ADMINISTRATORで停止。制限回避なし。予定GUI検査10項目は未実施。
- operation-journal.py Git blob d663f15ae15fa54af1ac57bd88d67fb11fadb51b。ローカル実行ファイルと保存後blob一致。py_compile成功。実SQLiteファイルで11/11 PASS: reserve, restart_no_dispatch, second_connection_hold, changed_intent, missing_effect, unattributed, wrong_effect, type_mismatch, reconciled, verified_no_dispatch, next_after_resolution。
## 追加確認 2026-11-27
保存版mock.htmlとbrowser-port.pyを取得し、実行ファイルのGit blob SHAを上記と一致させて再実行しました。システムChromiumは起動しましたが、ページ遷移はERR_BLOCKED_BY_ADMINISTRATORで拒否されました。固定GUI11件は未実施であり、管理制限を回避していません。実ブラウザとSQLiteの統合14件、実AI操作も未確認です。許可済みの別環境で実行してください。

## 実習で考えること
操作意図が永続化された直後にプロセスが停止したとする。再接続後のreserveはreconcile_onlyであり、新規送信権を意味しない。同じIDで内容を変えるとid_conflict、別IDで始めるとlane_hold。外部状態に期待結果と操作IDがそろえばeffect_verifiedになる。実際に何も送信されなかったことを証明できない場合はresult_unknownを維持する。
この教材のブラウザはsessionStorageを使う。タブ再読込とブラウザ終了を区別する。ブラウザ終了後は状態消失の可能性があり、永続ジャーナルだけから外部効果を復元したと主張しない。
## 統合の実装と残る検証
JavaScriptの参照モデルとPythonの実行経路は別実装です。Python側では trusted-executor.py が操作計画の検査、人間承認コールバック、journal予約、単一dispatch、読戻しを接続します。test-trusted-executor.py は模擬port、test-browser-executor.py は実ブラウザとの結合検査用です。人間管理ホストの使い方は [trusted-executor-exercise.md](trusted-executor-exercise.md) を参照してください。BrowserPortそのものは真正承認を保証しないため、applyをAIへ直接公開しないでください。対象IDと外部状態の永続結合、真正認証、ホストの排他所有は別の検証義務です。SQLiteの11項目は順次2接続と再オープンの検査であり、OSクラッシュ・電源断・同時書込・改竄耐性の証明ではない。公式FioriやSAP実機の操作は本実習の対象外。

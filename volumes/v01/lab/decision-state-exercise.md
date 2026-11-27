# 決定変更と並行AI成果物の実習
第03章対応。合成ケースのみ。Node.jsで `node decision-state-demo.mjs` を実行する（Node.js v22.16.0で保存版CLIの再現確認済み）。
D-003の販売数量3→4。旧期待値7個・450円、新期待値6個・600円。CONFIG/DATA/DOC/QAをstaleにし、未着手IF/ASISを維持。D-002/D-004は未決のまま。承認データは架空の入力であり、認証済み人間の承認を保証しない。並行書込の排他制御・永続保存は未実装。

## 検査記録
2026-11-27、保存版コード・JSONのGit blob一致を確認してNode.js v22.16.0で実行：
- initial: PASS
- changed: PASS
- stale: PASS
- unresolved: PASS
- original_unchanged: PASS
- no_approval: PASS
- wrong_actor: PASS
- changed_payload: PASS
- old_revision: PASS
- oversell: PASS
実SAP・AIセッション接続・ブラウザ操作は未検証。

保存版 decision-state-demo.mjs（7c30e28f35a856a87c7968d2ed0c90f616f0c4e4）と decision-state.json（20c70b16b9286047b2e9faca23905125d43b6f88）で10/10 PASS、終了コード0。同日、fit-routing-demo.mjs（1a50697132a7a3c656bdf7bcfdb07e59e383078d）と fit-routing-fixture.json（f248c972c89249cc1e8101c98f45a808fb0f1ff2）で8/8 PASS、終了コード0。対象は合成判断の再現であり、実SAP標準適合の証明ではありません。

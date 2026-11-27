# 6担当の成果物を共通決定から作る実習
第04章対応。Node.jsで `node parallel-demo.mjs` を実行。標準出力はJSON、検査結果は標準エラー。入力は decision-state.json と parallel-input.json。生成例は parallel-output.example.json。
各AIセッションには担当・共通入力・出力契約のみを渡す。独立AIの出力をこの例に合わせて検査する。現段階のコードは決定論的な参照生成器であり、AI並行実行ではない。verifyは固定例の厳密一致検査で、汎用の業務意味検査ではない。AMTは意味未確認で、変換・投入不可。画面観測は未実施。

## 検査
Code Modeで同一関数を実行。
- baseline: PASS
- stale_data: PASS
- wrong_doc_qty: PASS
- invented_amt: PASS
- invented_screen: PASS
- wrong_qa: PASS
- unauthorized: PASS
- duplicate: PASS
- missing: PASS
Node CLI直接実行・AI接続・GUI・SAP実機は未検証。

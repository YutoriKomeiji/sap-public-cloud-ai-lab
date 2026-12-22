# 第7巻　データ移行の実習

1. [変換と残高照合](lab/reconcile/README.md)の前半で、換算できても投入を保留する行を探します。
2. [部分成功と入金差分](lab/resume/README.md)で、調査対象と再開候補を分けます。
3. 変換と残高照合の後半で、総額の一致からは分からない誤りを探します。
4. [総合課題](lab/README.md)で担当交代時の引き継ぎを練習します。

実行にはNode.js 22以降を使います。2実習で計30件。合成データのみを対象とし、SAP環境には接続しません。

## AIに渡す資料

[変換](units/V07-MIG-MAP.json)・[依存関係](units/V07-MIG-DEP.json)・[投入後照合](units/V07-POSTCHECK.json)には解答も含みます。初回は practice.prompt と必要な入力データ、agent_contract だけを抜き出し、expected や正解に相当する項目を伏せてください。回答後に practice.acceptance と突き合わせ、条件を変えて practice.recheck に沿って再評価します。顧客データは使用しません。

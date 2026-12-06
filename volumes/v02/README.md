# 第2巻 付属教材 — 構想・Fit-to-Standard・見積
SAP Cloud × AI コンサル実務の虎の巻。SAP非公式教材。本文と一緒に、顧客との対話、設定の調査、見積、検収をAIと練習します。

## 企業研修・公式教育との組み合わせ

本教材はSAP導入における業務分析、Fit-to-Standardの準備、項目マッピング、見積、AIへの委任と成果物検収を練習する補助教材です。SAP実機操作や固有障害の再現を目的とする公式演習の代替ではありません。[SAP公式Learning Journey](https://learning.sap.com/learning-journeys/implementing-sap-s-4hana-cloud-public-edition)や、許可されたStarter System・学習環境と組み合わせて利用してください。

## 使い方
以下の順番でBookの該当章とJSONをAIに読み込ませます。1セッションにすべて渡す必要はありません。案件ID、決定ID、版、根拠と未決を共通に管理し、生成結果は人間が検収します。JSONのverificationにある数値は本文の公開演習の期待値であり、実顧客の値ではありません。

| 読順 | 章の識別子 | AI教材 |
| --- | --- | --- |
| 1 | 00-presales-risk | [V02-PRESALES](units/V02-PRESALES.json) |
| 2 | 05-customer-business-discovery | [V02-CUSTOMER-DISCOVERY](units/V02-CUSTOMER-DISCOVERY.json) |
| 3 | 01-workshop-decisions | [V02-WORKSHOP](units/V02-WORKSHOP.json) |
| 4 | 06-field-mapping-strategy | [V02-FIELD-MAPPING](units/V02-FIELD-MAPPING.json) |
| 5 | 02-estimate-change | [V02-ESTIMATE-CHANGE](units/V02-ESTIMATE-CHANGE.json) |
| 6 | 03-schedule-dependencies | [V02-SCHEDULE](units/V02-SCHEDULE.json) |
| 7 | 04-contract-capstone | [V02-CAPSTONE](units/V02-CAPSTONE.json) |

最初の指示例：
> 私はSAP導入の新人担当者です。この章と対応JSONを読んで、架空案件の質問票・判断台帳・設定候補・見積・検収を作ってください。資料にある事実と推測を分け、未決は補完せず責任者・期限を設定してください。正式SAP設定の確認できない箇所は未確認としてください。実SAP書込、外部送信、価格・契約の確約を行わないでください。

## 組織の判断知識を蓄積する実習

[PRESALES](units/V02-PRESALES.json)のK-P02とV02-ADOPTION-01では、IF見積の想起条件、情報源の独立性、技術採否の基準を練習します。[CUSTOMER-DISCOVERY](units/V02-CUSTOMER-DISCOVERY.json)のK-H05では、現場観察を知識候補へ変換し、別案件で適用条件を確認し直します。いずれもJSONのknowledge_designを読み込ませ、本文の指示に従います。保存・想起・更新・人間検収を別々に記録し、比較実施前に効果を断定しないでください。

続いて [WORKSHOP](units/V02-WORKSHOP.json) K-W01、[FIELD-MAPPING](units/V02-FIELD-MAPPING.json) K-M02、[ESTIMATE-CHANGE](units/V02-ESTIMATE-CHANGE.json) K-E10、[SCHEDULE](units/V02-SCHEDULE.json) K-D01を使い、要件、意味、見積、日程をつなぎます。[CAPSTONE](units/V02-CAPSTONE.json)のK-B06では、必要なカードの想起、案件固有の根拠の確認、成果物の検収、知識候補の更新を一つの仕事として扱います。

カードのID・適用条件・根拠・版を記録し、次の架空案件で同じ判断方法を使えるか試してください。合成例の値を別案件へ転記すること、未確認の原因を一般規則とすること、知識から承認権限を推定することは避けます。

## 実習
[FIELD-MAP-01](field-map-01/README.md)：項目マッピングCSV・架空fixture・検証コード。正常と未決、包装換算の版変更、影響する成果物を追います。

## 根拠と検証範囲
[参照資料](sources.md)は公式資料・公開資料への参照です。SAP公式教材の転載ではありません。個別テナント、対象版・国・scope、実機操作、実績工数は確認していません。独立AI比較実験は未実施です。各JSONの根拠・未検証欄と本文を合わせて確認してください。

書籍と教材の対応版は公開時に記録します。

# SAP公式資料・サンプルを参照するとき

このリポジトリの架空ERPと実習コードは、SAP標準画面を複製したものではありません。次の公式資料は別の学習先として案内します。各配布元の利用条件・ライセンス、対象版、必要な契約・環境を確認してください。

- [SAP Fiori Tools Samples：Travel App（固定commit）](https://github.com/SAP-samples/fiori-tools-samples/tree/cfbadf7c551477166831572ab0d390f8c06cbef0/V4/apps/travel)：Fiori elements / OData V4の旅行業務サンプル。SAP S/4HANA Cloud Public Editionの標準業務アプリやCBCではありません。
- [SAP TechEd 2026 TM267](https://github.com/SAP-samples/teched2026-TM267)：CBCに関連するイベント演習。イベント環境のアクセス情報は転載・利用しません。一般提供・契約条件は未確認です。
- [SAP Agent Interoperability](https://github.com/SAP-samples/agent-interoperability)：SAP側のプラットフォーム・管理権限等を必要とする連携の参照候補。本巻の実行環境には含めません。

Travel Appの固定版を調べる場合：

```sh
git clone https://github.com/SAP-samples/fiori-tools-samples.git
cd fiori-tools-samples
git checkout --detach cfbadf7c551477166831572ab0d390f8c06cbef0
cd V4/apps/travel
```

ここから先は配布元の手順、依存関係、個別ライセンス、通信先を確認してから進めてください。標準のmock構成には外部proxyが含まれるため、完全オフラインとみなさないでください。許可のない通信・資格情報・実データ・deployを扱いません。本教材への公式ソース、画像、ロゴの同梱は行いません。公式UIの描画・全通信先の動的検証は未完了であり、第1巻の基本演習に必要なものではありません。

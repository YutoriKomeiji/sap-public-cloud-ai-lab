# 原料の追跡範囲
Node.js 18以上で node validate.mjs を実行。合成12件。baseに各差分を上書き。recordsは開始番号、終了番号（両端含む）、原料、時間帯。1〜240の連続範囲のみ。serialは個体、hourは時間帯、shiftは全体。元の記録を正解とし、選択した粒度で調査範囲を集計する。defectsは対象原料の不良数で調査対象から引かない。carryは滞留の疑い、unknownは処理結果不明。数値は調査対象数。TRACEは連続性、BOUNDARYは切替根拠、RECONCILEは既存処理を確認。実機や出荷可否は検証しない。

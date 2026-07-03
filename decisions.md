# 設計判断ログ：Dev Navigator for Claude Code（devnav）

## 2026-07-02: 要件定義フェーズの決定事項

**決定1: 今回のスコープ**
- 決定: 要件定義書（project.md / requirements.md / roadmap.md / todo.md）のみ先に作成し、コード実装はPhase 2以降に行う
- 理由: devnav自体の思想（実装前にゴールとMVP範囲を固める）に沿うため

**決定2: プロジェクトの保存先**
- 決定: ワークスペース直下に`devnav/`フォルダを新規作成する
- 理由: 対象プロジェクトとは別に、devnavというツール自体の開発フォルダとして独立させるため

**決定3: 「Cloud Code」の表記**
- 決定: 指示書内の「Cloud Code」は「Claude Code」（Anthropicの開発ツール）を指すものとし、以降のドキュメント・出力文言は「Claude Code」で統一する
- 理由: ユーザー確認により明確化

**決定4: 対話入力の実装方式**
- 決定: `devnav init`の質問、`devnav report`の入力にinquirerを追加導入する
- 理由: Node標準readlineより対話UIが作りやすく、選択式・バリデーション付き入力に対応しやすいため
- 影響: 技術スタックにinquirerが追加される（requirements.mdに反映済み）

## 2026-07-02: Phase 2 実装時の決定事項

**決定5: chalk / inquirerのバージョン固定**
- 決定: chalk v4系、inquirer v8系（ともにCommonJS対応の最終メジャー）を採用する
- 理由: v5以降はESM専用となり、tsconfigのmodule: CommonJS構成と相性が悪いため

**決定6: roadmap.mdのパース方式**
- 決定: `Phase N: タイトル ステータス`という1行フォーマットを正とし、正規表現でパースする
- 理由: 人間が自由編集できるMarkdownでありながら、機械的にも読み取れる最小限の制約にするため
- 影響: ユーザーがこの記法を崩すと`devnav roadmap`が正しく表示できない（todo.mdに既知の制約として記録）

**決定7: 実機動作確認の扱い**
- 決定: 開発サンドボックスがnpmレジストリに接続できないため、`npm install`・CLI起動確認はユーザーのWindows/PowerShell環境で実施する
- 理由: サンドボックスのネットワーク制限（registry.npmjs.orgへの接続が403）
- 影響: ロジック部分（roadmap.mdパース、Markdownセクション抽出）はNode標準機能のみのテストコードで検証済み。TypeScript構文は`node --experimental-strip-types --check`で全ファイル確認済み。CLI全体の実行確認はtodo.mdの次回タスクとする

**決定8: 非TTY環境でのinit.tsクラッシュ対応**
- 決定: `devnav init`実行時、`process.stdin.isTTY`をチェックし、非対話端末では分かりやすいエラーメッセージで終了する。inquirer呼び出し全体をtry/catchで囲み、想定外エラーもスタックトレースではなく短いメッセージで終了させる
- 理由: 別セッションのClaude Codeが非対話シェルから`devnav init`を実行した際、`ERR_USE_AFTER_CLOSE: readline was closed`で異常終了する不具合を発見したため
- 影響: `src/commands/init.ts`を修正

# 要件定義書：Dev Navigator for Claude Code（devnav）

## 1. devnavが作成する管理フォルダ構成

`devnav init`実行時、対象プロジェクト配下に以下を作成する。

```
.devnav/
  project.md        プロジェクト概要（何を作るか・誰が使うか・完成条件）
  requirements.md    要件定義（MVP機能・対象外機能）
  roadmap.md          ロードマップ（フェーズ・進捗・マイルストーン）
  latest.md           現在地サマリー（次回すぐ再開するための情報）
  todo.md             今回の作業予定・未着手タスク
  reports/            作業レポート保存先（YYYY-MM-DD-HHMM.md）
  decisions.md        設計判断ログ
  issues.md           未解決の問題一覧
```

## 2. MVP機能仕様

### 2.1 `devnav init` — プロジェクト初期化

**機能**
- 新規プロジェクト用の質問を対話形式（inquirer）で表示する
  - 何を作るか
  - 誰が使うか
  - 完成条件
  - MVPに入れる機能
  - 今回入れない機能
- 回答をもとに`requirements.md`を生成する
- `roadmap.md`を生成する（フェーズ分割を提案）
- 初回実装指示（Claude Codeに渡す最初のプロンプト）を生成する
- `.devnav`フォルダと上記ファイル一式を作成する

**完了条件**
- `.devnav`フォルダが作成される
- `requirements.md` / `roadmap.md` / `latest.md`が作成される

### 2.2 `devnav start` — 開始時読み込み

**機能**
- `.devnav/latest.md`を読み込む
- `.devnav/roadmap.md`を読み込む
- `.devnav/todo.md`を読み込む
- Claude Codeに貼り付けるための開始プロンプトを標準出力に出力する

**出力フォーマット**

```
以下の内容を前提に、前回の続きから開発してください。

【プロジェクト概要】
...

【現在地】
...

【ロードマップ】
...

【今回の作業予定】
...

【注意事項】
...
```

### 2.3 `devnav report` — 作業レポート作成

**機能**
- 今日の作業内容をユーザーに対話形式（inquirer）で入力させる
- Claude Codeに貼るための「作業レポート生成プロンプト」を出力する
- ユーザーがClaude Codeの出力を貼り戻したら、Markdownとして保存する

**保存先**
```
.devnav/reports/YYYY-MM-DD-HHMM.md
```

**レポート形式**

```
# 作業レポート

## 今日やったこと
-

## 変更したファイル
-

## 決めた仕様
-

## ロードマップ変更
-

## 未解決の問題
-

## 次回やること
-

## 次回開始用サマリー
-
```

保存時、レポート内容をもとに`latest.md`と`todo.md`を更新する（詳細な更新ロジックはPhase2の設計で詰める）。

### 2.4 `devnav roadmap` — ロードマップ表示

**機能**
- 現在のロードマップを表示する
- Phaseごとの進捗を表示する
- 次のマイルストーンを表示する

**表示例**

```
Project: NFC受付システム

現在地:
Phase 2 / 4

Phase 1: 基本画面作成 完了
Phase 2: 受付フロー作成 進行中
Phase 3: 通知機能 未着手
Phase 4: 実証用デモ 未着手

次のマイルストーン:
受付完了画面まで通す
```

### 2.5 `devnav export` — Claude Code用エクスポート

**機能**
- 要件定義（requirements.md）
- ロードマップ（roadmap.md）
- 現在地（latest.md）
- todo（todo.md）

以上をまとめて、Claude Codeに貼り付けやすい形式で標準出力に出力する。

## 3. ロードマップ変更の扱い

作業中に設計変更があった場合、`devnav report`または今後追加予定の変更コマンドからロードマップを更新できるようにする。変更時は必ず以下を`roadmap.md`または`decisions.md`に記録する。

```
## ロードマップ変更

変更前:
-

変更後:
-

変更理由:
-

影響:
-
```

## 4. 重要なUX方針

- devnavはユーザーを縛らない。やることを強制しない。
- 表示するのは「現在地」「次の作業予定」「ロードマップ変更」「未解決問題」「次回引き継ぎ」に限定する。
- 「次はこれをやれ」と強く命令しない。ユーザーが聞いた時だけ詳しく提案する。

## 5. 非機能要件・実装方針

- 実装形態: 最初はCLIツールとして作る
- 対象環境: Windows / PowerShell / Node.js
- 技術スタック: Node.js, TypeScript, Commander.js, fs-extra, chalk
- 対話入力: inquirerを追加して使用する（`devnav init`の質問、`devnav report`の入力）
- ファイル出力: すべてUTF-8のMarkdownで、`fs-extra`を用いて書き込む
- Claude Codeという呼称で統一する（出力プロンプト・ドキュメント内表記）

## 6. 今回は作らない機能（MVP対象外）

- Claude Code本体との直接連携
- セッション使用率90%検知
- GUI
- VS Code拡張
- 自動Git解析
- 自動AI実行
- 複数AIツール対応
- クラウド同期
- ログイン機能
- 課金機能

## 7. 将来追加したい機能（バックログ）

- セッション使用率または作業量を推定し、引き継ぎ書作成を提案
- Git差分から変更ファイルを自動取得
- VS Code拡張化
- Cursor / Claude Code / Cline対応
- 複数プロジェクト管理
- ロードマップの視覚化
- 進捗タイムライン
- 設計判断ログの検索
- 作業レポートの自動要約

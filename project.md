# Dev Navigator for Claude Code（devnav）

## 目的

Claude Codeで開発を始める前に、いきなり実装へ進まず、要件定義・ロードマップ・作業レポート・次回引き継ぎを管理できる開発支援ツールを作る。

devnavは「AIに記憶させるツール」ではない。Claude Codeに渡す前の開発内容を整理し、プロジェクトの現在地を失わないためのナビゲーションツールである。

## 誰が使うか

- Claude Codeなど、AIコーディングツールを使って個人・小規模チームで開発する開発者本人
- 1つのプロジェクトを複数セッション・複数日にまたいで進める開発者
- 「前回どこまでやったか」「次に何をやるか」をAIとの会話に頼らず把握したい人

## 何を作るか

Windows / PowerShell / Node.js上で動くCLIツール。

```
devnav init      プロジェクト初期化（要件定義・ロードマップ・初回実装指示を生成）
devnav start     開始プロンプトを出力（現在地をClaude Codeに引き継ぐ）
devnav report    作業レポート生成プロンプトの出力、および結果の保存
devnav roadmap   現在地・フェーズ進捗の表示
devnav export    要件定義・ロードマップ・現在地・todoの統合エクスポート
```

## 基本コンセプト

ユーザーが「何かを作りたい」と入力したら、すぐに実装させない。まず以下を整理する。

1. 何を作るか
2. 誰が使うか
3. 完成条件
4. MVPに入れる機能
5. 今回入れない機能

その後、要件定義書・ロードマップ・初回実装指示・次回読み込み用サマリーを生成する。

## 最重要思想

devnavの価値は、AIに全てを覚えさせることではない。価値は、開発者とAIが同じ地図を見ながら開発を進められること。

Claude Codeに雑に実装させる前に、次を支援する。

- ゴールを決める
- MVP範囲を決める
- ロードマップを作る
- 作業後に現在地を更新する
- 次回すぐ再開できるようにする

## MVPの完成条件

1. `devnav init`で`.devnav`フォルダを作成できる
2. 質問回答から`requirements.md`を作成できる
3. `roadmap.md`を作成できる
4. `latest.md`を作成できる
5. `devnav start`でClaude Code用の開始プロンプトを出力できる
6. `devnav report`で作業レポート生成用プロンプトを出力できる
7. 作業レポートを`reports`フォルダに保存できる
8. `devnav roadmap`で現在地を表示できる
9. `devnav export`でClaude Code貼り付け用の統合指示を出力できる

## 対象環境・技術スタック

- 対象環境: Windows / PowerShell / Node.js
- 言語・ライブラリ: TypeScript, Commander.js, fs-extra, chalk, inquirer（対話式の質問入力用）

## 呼称について

指示書中の「Cloud Code」は「Claude Code」（Anthropicの開発ツール）を指す。本ドキュメント以降、出力文言・コード内表記は「Claude Code」で統一する。

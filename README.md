# devnav

Claude Code（またはその他のAIコーディングツール）でプロジェクトを進めるとき、セッションをまたぐと「何を作っているのか」「今どこまで進んだのか」を見失いがちです。

devnav は、実装に入る前にゴール・ロードマップ・現在地を整理し、セッションが変わっても迷わず続きから開発を再開できるようにする CLI ツールです。

![devnav デモ: init → roadmap → start](./devnav-demo.gif)

## インストール

```bash
npm install -g devnav
```

Node.js 18 以上が必要です。

## 使い方

プロジェクトのルートディレクトリで、以下の順に使います。

### 1. `devnav init`

対話形式でいくつか質問に答えると、`.devnav/` フォルダに以下のファイルが作成されます。

| ファイル | 内容 |
|---|---|
| `project.md` | 何を・誰のために・どこまで作るか |
| `requirements.md` | 要件定義 |
| `roadmap.md` | フェーズ分けされたロードマップと現在地 |
| `latest.md` | 現在地のサマリー |
| `todo.md` | 次にやること・未解決の問題 |
| `decisions.md` | 設計判断ログ |
| `issues.md` | 未解決の問題の履歴 |
| `reports/` | `devnav report` で保存される作業レポート |

実行後、Claude Code にそのまま貼り付けられる開始プロンプトが表示されます。

```bash
devnav init
```

### 2. `devnav start`

`latest.md` / `roadmap.md` / `todo.md` の内容を読み込み、「前回の続きから開発してください」という形式のプロンプトを出力します。新しいセッションを始めるときに、これを貼り付けるだけで文脈を復元できます。

```bash
devnav start
```

### 3. `devnav roadmap`

現在のロードマップと各フェーズの進捗（完了 / 進行中 / 未着手）を表示します。

```bash
devnav roadmap
```

### 4. `devnav report`

作業内容を入力すると、Claude Code 向けの「作業レポート生成プロンプト」を出力します。生成されたレポートを貼り戻すと、`reports/` に保存されると同時に `latest.md` / `todo.md` / `issues.md` / `roadmap.md` が自動更新されます。

```bash
devnav report
```

### 5. `devnav export`

要件定義・ロードマップ・現在地・todo をまとめて出力します。別のAIツールに文脈を渡したいときや、他の人に共有したいときに使います。

```bash
devnav export
```

## 注意事項

- `init` / `report` は対話式の質問（`inquirer`）を使うため、対話端末（ターミナルを直接開いた状態）でのみ実行できます。CI・パイプ実行・非対話シェルからは実行できません。
- `roadmap.md` は `devnav init` が生成するフォーマット（`Phase N: タイトル 完了/進行中/未着手`）を前提にパースします。手動で編集して形式が崩れると、該当行は読み取れず警告が表示されます。

## 開発

```bash
git clone <このリポジトリ>
cd devnav
npm install
npm run build   # dist/ にコンパイル
npm run dev     # ts-nodeでソースを直接実行
npm test        # ユニットテストを実行
```

### デモGIFの作成

X等での告知用に、ターミナル操作のデモGIFを作る場合は以下の手順が手軽です。

- Windows: [ScreenToGif](https://www.screentogif.com/) でターミナルウィンドウを選択して録画 → そのままGIF書き出し
- macOS/Linux/WSL: [asciinema](https://asciinema.org/) + [agg](https://github.com/asciinema/agg)
  ```bash
  asciinema rec devnav-demo.cast   # 録画（Ctrl-Dで終了）
  agg devnav-demo.cast devnav-demo.gif   # GIFに変換
  ```

収録する操作の流れ（30〜40秒程度に収まる）:

```powershell
mkdir devnav-demo
cd devnav-demo
devnav init
#   プロジェクト名は？            → タスク管理API
#   何を作りますか？              → シンプルなTODO管理REST API
#   誰が使いますか？              → 個人開発者
#   完成条件は？                  → CRUD一通りが動く
#   MVPに入れる機能は？           → タスク作成,一覧取得,完了フラグ更新
#   今回入れない機能は？          → 認証,チーム共有

devnav roadmap
devnav start
```

`devnav init` 直後に表示される「Claude Codeに貼り付けるプロンプト」と、`devnav start` が前回の続きを要約して出してくれる様子が、devnavの価値（セッションをまたいでも迷わない）を最も端的に伝えられます。

## ライセンス

MIT

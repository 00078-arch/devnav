# 今回の作業予定（Phase 3 実機確認待ち）

## 次回やること

- [x] Windows実機での`devnav init`検証中に発覚した非TTYクラッシュ（ERR_USE_AFTER_CLOSE）を修正（TTYチェック＋try/catch追加）
- [x] Windows/PowerShellの対話端末で`devnav init` / `devnav roadmap` / `devnav start`を実行し、動作確認済み
- [x] `devnav report`実装（対話入力→レポート生成プロンプト出力→貼り戻し保存→latest.md/todo.md/issues.md/roadmap.md自動更新）
- [x] `devnav export`実装（requirements.md / roadmap.md / latest.md / todo.mdの統合出力）
- [ ] Windows実機で`npm run build`後、`devnav report`を実行し、以下を確認する
  - エディタ（inquirerのeditor型プロンプト、既定はメモ帳想定）が正しく開くか
  - レポート保存後に`latest.md`の現在地・`todo.md`の次回やること/未解決の問題が更新されるか
  - `.devnav/reports/`にYYYY-MM-DD-HHMM.mdが保存されるか
- [ ] Windows実機で`devnav export`を実行し、要件定義・ロードマップ・現在地・todoが1つの出力にまとまるか確認する
- [ ] Phase 4（chalk視認性向上・エラーハンドリング・README・npmパッケージ化）に着手する

### 要ユーザー対応（AIでは自動化できない作業）
- [ ] GitHub上に`nittoro/devnav`リポジトリを作成し、`git remote add origin ...` → `git push`（gh CLI未インストールのため要手動）
- [ ] 実際のデモGIFの録画・README埋め込み（コマンド例は用意済み、録画自体は手元で実施）
- [ ] `npm login` → `npm publish`（npmアカウントでの実行が必要）

## 未解決の問題

- 開発サンドボックスがnpmレジストリ（registry.npmjs.org）に接続できず、`npm install`と実行確認ができない。ロジック部分（roadmap.mdのパース、Markdownセクション抽出・置換）はNode標準機能のみで書いたテストコードで検証済み、TypeScriptの構文チェックも`node --experimental-strip-types --check`で全ファイル通過済み。ただし`devnav report`のeditorプロンプト（外部エディタ起動）は実機でしか確認できない。
- `roadmap.md`の手動編集自由度とパース可能性の両立は、現状「`Phase N: タイトル ステータス`」という1行フォーマットに固定することで対応。ユーザーがこの記法を崩すと`devnav roadmap`が読み取れなくなる点は既知の制約。

## 注意事項

- 出力文言は「Claude Code」で統一する
- 対話入力はinquirer（v8系、CommonJS対応版）を使用。`report`ではeditor型プロンプトを使用（外部エディタが開く）
- 対象環境はWindows / PowerShellを最優先で確認する

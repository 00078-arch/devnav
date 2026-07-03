export interface InitAnswers {
  projectName: string;
  what: string; // 何を作るか
  who: string; // 誰が使うか
  doneCondition: string; // 完成条件
  mvpFeatures: string[]; // MVPに入れる機能
  outOfScope: string[]; // 今回入れない機能
}

function bulletList(items: string[]): string {
  if (items.length === 0) {
    return "- (未記入)";
  }
  return items.map((item) => `- ${item}`).join("\n");
}

export function buildProjectMd(a: InitAnswers): string {
  return `# ${a.projectName}

## 何を作るか
${a.what}

## 誰が使うか
${a.who}

## 完成条件
${a.doneCondition}

## MVPに入れる機能
${bulletList(a.mvpFeatures)}

## 今回入れない機能
${bulletList(a.outOfScope)}
`;
}

export function buildRequirementsMd(a: InitAnswers): string {
  return `# 要件定義：${a.projectName}

## MVPに入れる機能
${bulletList(a.mvpFeatures)}

## 今回入れない機能
${bulletList(a.outOfScope)}

## 完成条件
${a.doneCondition}
`;
}

export function buildRoadmapMd(a: InitAnswers): string {
  return `Project: ${a.projectName}

現在地:
Phase 1 / 1

Phase 1: MVP実装 未着手

次のマイルストーン:
${a.doneCondition}

---

## ロードマップ変更

（変更が発生した場合、以下の形式で追記する）

\`\`\`
変更前:
-

変更後:
-

変更理由:
-

影響:
-
\`\`\`
`;
}

export function buildLatestMd(a: InitAnswers): string {
  return `# 現在地サマリー

## プロジェクト概要
${a.what}（誰が使うか: ${a.who}）

## 現在地
Phase 1 着手前（初期化直後）

## 注意事項
- 完成条件: ${a.doneCondition}
`;
}

export function buildTodoMd(a: InitAnswers): string {
  return `# 今回の作業予定

## 次回やること
${bulletList(a.mvpFeatures)}

## 未解決の問題
（なし）

## 注意事項
（なし）
`;
}

export function buildDecisionsMd(): string {
  return `# 設計判断ログ

（設計変更や仕様決定があった場合、ここに記録する）
`;
}

export function buildIssuesMd(): string {
  return `# 未解決の問題

（現時点でなし）
`;
}

export function buildInitialPrompt(a: InitAnswers): string {
  return `以下の内容を前提に、実装を始めてください。

【プロジェクト概要】
${a.what}（誰が使うか: ${a.who}）

【完成条件】
${a.doneCondition}

【MVPに入れる機能】
${bulletList(a.mvpFeatures)}

【今回入れない機能】
${bulletList(a.outOfScope)}

【注意事項】
- まずMVPに入れる機能の範囲だけを実装してください。
- 今回入れない機能には手を出さないでください。
- 実装後、区切りの良いところで作業内容を教えてください（devnav reportで記録します）。
`;
}

/**
 * devnav report が生成する作業レポートの空テンプレート。
 * 見出し構成はrequirements.mdのレポート形式と完全に一致させること
 * （devnav reportのセクション自動抽出がこの見出し名に依存しているため）。
 */
export function buildReportSkeleton(): string {
  return `# 作業レポート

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
`;
}

export function buildReportPrompt(workSummary: string): string {
  return `今日の作業内容をもとに、以下のテンプレートに沿った「作業レポート」をMarkdownで作成してください。
見出し（## で始まる行）は削除・変更せず、この構成のまま埋めてください。空の項目は「（なし）」としてください。

【今日の作業内容（入力メモ）】
${workSummary && workSummary.trim() ? workSummary.trim() : "（メモなし。ここまでの会話・実装内容から判断して埋めてください）"}

【出力テンプレート】
${buildReportSkeleton()}`;
}

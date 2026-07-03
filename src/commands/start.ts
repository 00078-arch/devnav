import chalk from "chalk";
import { readDevnavFile, devnavExists, FILE_NAMES } from "../lib/paths";
import { extractSection } from "../lib/markdown";

export function runStart(): void {
  const cwd = process.cwd();

  if (!devnavExists(cwd)) {
    console.log(
      chalk.red("このディレクトリに .devnav が見つかりません。先に `devnav init` を実行してください。")
    );
    return;
  }

  const latest = readDevnavFile(FILE_NAMES.latest, cwd) ?? "";
  const roadmap = readDevnavFile(FILE_NAMES.roadmap, cwd) ?? "";
  const todo = readDevnavFile(FILE_NAMES.todo, cwd) ?? "";

  const projectOverview = extractSection(latest, "プロジェクト概要") || "(未記入)";
  const currentPosition = extractSection(latest, "現在地") || "(未記入)";
  const notes = extractSection(latest, "注意事項") || "(未記入)";
  const nextActions = extractSection(todo, "次回やること") || "(未記入)";

  // ロードマップは変更履歴を除いた、フェーズ一覧+マイルストーンまでの本体部分のみを渡す
  const roadmapBody = roadmap.split(/\n---\n/)[0].trim() || "(未記入)";

  const prompt = `以下の内容を前提に、前回の続きから開発してください。

【プロジェクト概要】
${projectOverview}

【現在地】
${currentPosition}

【ロードマップ】
${roadmapBody}

【今回の作業予定】
${nextActions}

【注意事項】
${notes}
`;

  console.log(prompt);
}

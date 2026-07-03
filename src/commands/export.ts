import chalk from "chalk";
import { devnavExists, readDevnavFile, FILE_NAMES } from "../lib/paths";

export function runExport(): void {
  const cwd = process.cwd();

  if (!devnavExists(cwd)) {
    console.log(
      chalk.red("このディレクトリに .devnav が見つかりません。先に `devnav init` を実行してください。")
    );
    return;
  }

  const requirements = readDevnavFile(FILE_NAMES.requirements, cwd);
  const roadmap = readDevnavFile(FILE_NAMES.roadmap, cwd);
  const latest = readDevnavFile(FILE_NAMES.latest, cwd);
  const todo = readDevnavFile(FILE_NAMES.todo, cwd);

  const missing: string[] = [];
  if (!requirements) missing.push(FILE_NAMES.requirements);
  if (!roadmap) missing.push(FILE_NAMES.roadmap);
  if (!latest) missing.push(FILE_NAMES.latest);
  if (!todo) missing.push(FILE_NAMES.todo);

  if (missing.length > 0) {
    console.log(chalk.yellow(`一部のファイルが見つかりません: ${missing.join(", ")}\n`));
  }

  // ロードマップは変更履歴（--- 以降）を除いた本体部分のみをエクスポートに含める
  const roadmapBody = roadmap ? roadmap.split(/\n---\n/)[0].trim() : "(roadmap.md が見つかりません)";

  const output = `Claude Codeへ：以下を前提として開発を進めてください。

【要件定義】
${requirements ?? "(requirements.md が見つかりません)"}

【ロードマップ】
${roadmapBody}

【現在地】
${latest ?? "(latest.md が見つかりません)"}

【今回のtodo】
${todo ?? "(todo.md が見つかりません)"}
`;

  console.log(output);
}

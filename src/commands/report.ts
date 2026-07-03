import * as fs from "fs-extra";
import * as path from "path";
import chalk from "chalk";
import inquirer from "inquirer";
import { assertInteractiveTerminal } from "../lib/tty";
import {
  devnavExists,
  getReportsDir,
  getDevnavFilePath,
  readDevnavFile,
  FILE_NAMES,
} from "../lib/paths";
import { extractSection, replaceSection } from "../lib/markdown";
import { buildReportPrompt, buildReportSkeleton } from "../lib/templates";

function formatTimestamp(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(
    d.getHours()
  )}${pad(d.getMinutes())}`;
}

/**
 * 保存されたレポート本文から「次回開始用サマリー」「次回やること」
 * 「未解決の問題」「ロードマップ変更」を拾い、latest.md / todo.md / issues.md /
 * roadmap.md に反映する。どのファイルも見つからなければ何もしない
 * （devnav initを未実行のまま呼ばれることは runReport 側で弾いている）。
 */
function updateFollowUpFiles(reportBody: string, cwd: string): void {
  const nextSummary = extractSection(reportBody, "次回開始用サマリー");
  const nextActions = extractSection(reportBody, "次回やること");
  const openIssues = extractSection(reportBody, "未解決の問題");
  const roadmapChange = extractSection(reportBody, "ロードマップ変更");

  const updatedFiles: string[] = [];

  if (nextSummary) {
    const latest = readDevnavFile(FILE_NAMES.latest, cwd);
    if (latest !== null) {
      const updated = replaceSection(latest, "現在地", nextSummary);
      fs.writeFileSync(getDevnavFilePath(FILE_NAMES.latest, cwd), updated);
      updatedFiles.push(FILE_NAMES.latest);
    }
  }

  if (nextActions || openIssues) {
    const todo = readDevnavFile(FILE_NAMES.todo, cwd);
    if (todo !== null) {
      let updated = todo;
      if (nextActions) updated = replaceSection(updated, "次回やること", nextActions);
      if (openIssues) updated = replaceSection(updated, "未解決の問題", openIssues);
      fs.writeFileSync(getDevnavFilePath(FILE_NAMES.todo, cwd), updated);
      updatedFiles.push(FILE_NAMES.todo);
    }
  }

  if (openIssues) {
    const issuesPath = getDevnavFilePath(FILE_NAMES.issues, cwd);
    const existing = fs.existsSync(issuesPath)
      ? fs.readFileSync(issuesPath, "utf-8")
      : "# 未解決の問題\n";
    const dateHeader = `\n## ${new Date().toISOString().slice(0, 10)}\n${openIssues}\n`;
    fs.writeFileSync(issuesPath, existing.trimEnd() + "\n" + dateHeader);
    updatedFiles.push(FILE_NAMES.issues);
  }

  if (roadmapChange) {
    const roadmapPath = getDevnavFilePath(FILE_NAMES.roadmap, cwd);
    if (fs.existsSync(roadmapPath)) {
      const existing = fs.readFileSync(roadmapPath, "utf-8");
      const entry = `\n### ${new Date().toISOString().slice(0, 10)}\n${roadmapChange}\n`;
      fs.writeFileSync(roadmapPath, existing.trimEnd() + "\n" + entry);
      updatedFiles.push(FILE_NAMES.roadmap);
    }
  }

  if (updatedFiles.length > 0) {
    console.log(chalk.cyan(`更新しました: ${updatedFiles.join(", ")}`));
  }
}

export async function runReport(): Promise<void> {
  const cwd = process.cwd();

  if (!devnavExists(cwd)) {
    console.log(
      chalk.red("このディレクトリに .devnav が見つかりません。先に `devnav init` を実行してください。")
    );
    return;
  }

  if (!assertInteractiveTerminal("report")) {
    process.exitCode = 1;
    return;
  }

  try {
    const { workSummary } = await inquirer.prompt<{ workSummary: string }>([
      {
        type: "editor",
        name: "workSummary",
        message: "今日の作業内容を書いてください（エディタが開きます。保存して閉じると次に進みます）",
        default: "- ",
      },
    ]);

    console.log(chalk.cyan("\n以下をClaude Codeに貼り付けて、作業レポートを生成してください。\n"));
    console.log(buildReportPrompt(workSummary));

    const { reportBody } = await inquirer.prompt<{ reportBody: string }>([
      {
        type: "editor",
        name: "reportBody",
        message:
          "Claude Codeが生成したレポートをこのエディタに貼り付け、保存して閉じてください",
        default: buildReportSkeleton(),
      },
    ]);

    if (!reportBody || !reportBody.trim()) {
      console.log(chalk.yellow("内容が空だったため、レポートは保存しませんでした。"));
      return;
    }

    fs.ensureDirSync(getReportsDir(cwd));
    const timestamp = formatTimestamp(new Date());
    const reportPath = path.join(getReportsDir(cwd), `${timestamp}.md`);
    fs.writeFileSync(reportPath, reportBody);
    console.log(chalk.green(`\nレポートを保存しました: ${reportPath}`));

    updateFollowUpFiles(reportBody, cwd);
  } catch (err) {
    console.log(chalk.red("\nレポート作成中にエラーが発生しました。"));
    console.log(chalk.gray(String(err instanceof Error ? err.message : err)));
    process.exitCode = 1;
  }
}

import chalk from "chalk";
import { readDevnavFile, devnavExists, FILE_NAMES } from "../lib/paths";
import { parseRoadmap, PhaseStatus } from "../lib/markdown";

function statusColor(status: PhaseStatus, text: string): string {
  if (status === "完了") return chalk.green(text);
  if (status === "進行中") return chalk.yellow(text);
  return chalk.gray(text);
}

export function runRoadmap(): void {
  const cwd = process.cwd();

  if (!devnavExists(cwd)) {
    console.log(
      chalk.red("このディレクトリに .devnav が見つかりません。先に `devnav init` を実行してください。")
    );
    return;
  }

  const raw = readDevnavFile(FILE_NAMES.roadmap, cwd);
  if (!raw) {
    console.log(chalk.red("roadmap.md が見つかりません。"));
    return;
  }

  const roadmap = parseRoadmap(raw);

  console.log(`Project: ${roadmap.projectName}\n`);
  console.log(chalk.bold("現在地:"));
  console.log(`Phase ${roadmap.currentPhase} / ${roadmap.totalPhases}\n`);

  if (roadmap.phases.length === 0) {
    console.log(
      chalk.yellow("Phase行を読み取れませんでした。roadmap.mdの記法（例: 'Phase 1: xxx 完了'）を確認してください。")
    );
  } else {
    for (const phase of roadmap.phases) {
      const line = `Phase ${phase.number}: ${phase.title} ${phase.status}`;
      console.log(statusColor(phase.status, line));
    }
  }

  console.log(chalk.bold("\n次のマイルストーン:"));
  console.log(roadmap.milestone);
}

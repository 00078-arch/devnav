import * as fs from "fs-extra";
import chalk from "chalk";
import inquirer from "inquirer";
import {
  getDevnavDir,
  getDevnavFilePath,
  getReportsDir,
  devnavExists,
  FILE_NAMES,
} from "../lib/paths";
import {
  InitAnswers,
  buildProjectMd,
  buildRequirementsMd,
  buildRoadmapMd,
  buildLatestMd,
  buildTodoMd,
  buildDecisionsMd,
  buildIssuesMd,
  buildInitialPrompt,
} from "../lib/templates";
import { assertInteractiveTerminal } from "../lib/tty";

function splitList(raw: string): string[] {
  return raw
    .split(/[,、\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * .devnav 一式をディスクに書き出す。
 * inquirerに依存しないため、単体テストや将来の非対話実行から呼び出せる。
 */
export function createDevnavFiles(
  answers: InitAnswers,
  cwd: string = process.cwd()
): void {
  fs.ensureDirSync(getDevnavDir(cwd));
  fs.ensureDirSync(getReportsDir(cwd));

  fs.writeFileSync(getDevnavFilePath(FILE_NAMES.project, cwd), buildProjectMd(answers));
  fs.writeFileSync(
    getDevnavFilePath(FILE_NAMES.requirements, cwd),
    buildRequirementsMd(answers)
  );
  fs.writeFileSync(getDevnavFilePath(FILE_NAMES.roadmap, cwd), buildRoadmapMd(answers));
  fs.writeFileSync(getDevnavFilePath(FILE_NAMES.latest, cwd), buildLatestMd(answers));
  fs.writeFileSync(getDevnavFilePath(FILE_NAMES.todo, cwd), buildTodoMd(answers));
  fs.writeFileSync(getDevnavFilePath(FILE_NAMES.decisions, cwd), buildDecisionsMd());
  fs.writeFileSync(getDevnavFilePath(FILE_NAMES.issues, cwd), buildIssuesMd());
}

export async function runInit(): Promise<void> {
  const cwd = process.cwd();

  if (!assertInteractiveTerminal("init")) {
    process.exitCode = 1;
    return;
  }

  try {
    if (devnavExists(cwd)) {
      const { overwrite } = await inquirer.prompt([
        {
          type: "confirm",
          name: "overwrite",
          message:
            ".devnav はすでに存在します。既存のファイルを上書きして初期化し直しますか？",
          default: false,
        },
      ]);
      if (!overwrite) {
        console.log(chalk.yellow("初期化を中止しました。"));
        return;
      }
    }

    console.log(chalk.cyan("プロジェクトについて教えてください。\n"));

    const rawAnswers = await inquirer.prompt<{
      projectName: string;
      what: string;
      who: string;
      doneCondition: string;
      mvpFeaturesRaw: string;
      outOfScopeRaw: string;
    }>([
      { type: "input", name: "projectName", message: "プロジェクト名は？" },
      { type: "input", name: "what", message: "何を作りますか？" },
      { type: "input", name: "who", message: "誰が使いますか？" },
      { type: "input", name: "doneCondition", message: "完成条件は？（何ができたら完成か）" },
      {
        type: "input",
        name: "mvpFeaturesRaw",
        message: "MVPに入れる機能は？（カンマ区切りで複数入力可）",
      },
      {
        type: "input",
        name: "outOfScopeRaw",
        message: "今回入れない機能は？（カンマ区切りで複数入力可）",
      },
    ]);

    const answers: InitAnswers = {
      projectName: rawAnswers.projectName || "名称未設定プロジェクト",
      what: rawAnswers.what,
      who: rawAnswers.who,
      doneCondition: rawAnswers.doneCondition,
      mvpFeatures: splitList(rawAnswers.mvpFeaturesRaw),
      outOfScope: splitList(rawAnswers.outOfScopeRaw),
    };

    createDevnavFiles(answers, cwd);

    console.log(chalk.green("\n.devnav を作成しました。"));
    console.log(chalk.gray(`  ${getDevnavDir(cwd)}`));

    console.log(chalk.cyan("\n以下をClaude Codeに貼り付けて開発を始めてください。\n"));
    console.log(buildInitialPrompt(answers));
  } catch (err) {
    console.log(
      chalk.red(
        "\n質問への入力中にエラーが発生し、初期化を中断しました。対話端末から実行し直してください。"
      )
    );
    console.log(chalk.gray(String(err instanceof Error ? err.message : err)));
    process.exitCode = 1;
  }
}

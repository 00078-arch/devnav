#!/usr/bin/env node
import { Command } from "commander";
import { runInit } from "./commands/init";
import { runRoadmap } from "./commands/roadmap";
import { runStart } from "./commands/start";
import { runReport } from "./commands/report";
import { runExport } from "./commands/export";

const program = new Command();

program
  .name("devnav")
  .description(
    "Dev Navigator for Claude Code - 実装前にゴールとロードマップを整理し、現在地を見失わないためのCLIツール"
  )
  .version("0.1.0");

program
  .command("init")
  .description("プロジェクトを初期化し、.devnav 一式（要件定義・ロードマップ等）を作成する")
  .action(async () => {
    await runInit();
  });

program
  .command("start")
  .description("latest.md / roadmap.md / todo.md を読み込み、Claude Code用の開始プロンプトを出力する")
  .action(() => {
    runStart();
  });

program
  .command("roadmap")
  .description("現在のロードマップとフェーズ進捗を表示する")
  .action(() => {
    runRoadmap();
  });

program
  .command("report")
  .description("作業レポート生成プロンプトの出力、貼り戻し内容の保存、latest.md/todo.mdの更新")
  .action(async () => {
    await runReport();
  });

program
  .command("export")
  .description("要件定義・ロードマップ・現在地・todoをClaude Code貼り付け用に統合出力する")
  .action(() => {
    runExport();
  });

program.parse(process.argv);

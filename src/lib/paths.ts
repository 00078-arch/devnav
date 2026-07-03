import * as path from "path";
import * as fs from "fs-extra";

/**
 * .devnav フォルダおよび配下ファイルのパス解決を一箇所にまとめる。
 * カレントディレクトリ (process.cwd()) を対象プロジェクトのルートとみなす。
 */
export function getDevnavDir(cwd: string = process.cwd()): string {
  return path.join(cwd, ".devnav");
}

export function getReportsDir(cwd: string = process.cwd()): string {
  return path.join(getDevnavDir(cwd), "reports");
}

export const FILE_NAMES = {
  project: "project.md",
  requirements: "requirements.md",
  roadmap: "roadmap.md",
  latest: "latest.md",
  todo: "todo.md",
  decisions: "decisions.md",
  issues: "issues.md",
} as const;

export function getDevnavFilePath(
  fileName: string,
  cwd: string = process.cwd()
): string {
  return path.join(getDevnavDir(cwd), fileName);
}

export function devnavExists(cwd: string = process.cwd()): boolean {
  return fs.existsSync(getDevnavDir(cwd));
}

export function readDevnavFile(
  fileName: string,
  cwd: string = process.cwd()
): string | null {
  const filePath = getDevnavFilePath(fileName, cwd);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  return fs.readFileSync(filePath, "utf-8");
}

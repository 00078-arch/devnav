/**
 * devnavが生成するMarkdownファイルは "## 見出し" 単位でセクション化されている。
 * これを前提に、指定した見出しの本文だけを取り出す。
 */
export function extractSection(markdown: string, headingText: string): string {
  const escaped = headingText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `^##\\s+${escaped}\\s*\\n([\\s\\S]*?)(?=\\n##\\s|\\n#\\s|$)`,
    "m"
  );
  const match = markdown.match(pattern);
  if (!match) {
    return "";
  }
  return match[1].trim();
}

/**
 * 指定した見出し（## 見出し）の本文をnewBodyで置き換える。
 * 見出しが見つからない場合は、ファイル末尾に新しいセクションとして追記する。
 * extractSectionと対になるユーティリティ。
 */
export function replaceSection(
  markdown: string,
  headingText: string,
  newBody: string
): string {
  const escaped = headingText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `(^##\\s+${escaped}\\s*\\n)([\\s\\S]*?)(?=\\n##\\s|\\n#\\s|$)`,
    "m"
  );
  const trimmedBody = newBody.trim();
  if (pattern.test(markdown)) {
    return markdown.replace(pattern, (_full, headingLine: string) => `${headingLine}${trimmedBody}\n`);
  }
  const separator = markdown.endsWith("\n") ? "" : "\n";
  return `${markdown}${separator}\n## ${headingText}\n${trimmedBody}\n`;
}

export type PhaseStatus = "完了" | "進行中" | "未着手";

export interface RoadmapPhase {
  number: number;
  title: string;
  status: PhaseStatus;
}

export interface ParsedRoadmap {
  projectName: string;
  currentPhase: number;
  totalPhases: number;
  phases: RoadmapPhase[];
  milestone: string;
}

/**
 * devnav initが生成する roadmap.md のフォーマットを前提としたパーサー。
 * フォーマット:
 *   Project: {name}
 *
 *   現在地:
 *   Phase {n} / {total}
 *
 *   Phase 1: {title} {status}
 *   Phase 2: {title} {status}
 *   ...
 *
 *   次のマイルストーン:
 *   {text}
 *
 * ユーザーが手で自由に編集した場合、一部の行が読み取れないことがある。
 * その場合は空文字・空配列で返し、呼び出し側でエラーメッセージを出す。
 */
export function parseRoadmap(markdown: string): ParsedRoadmap {
  const projectMatch = markdown.match(/^Project:\s*(.+)$/m);
  const currentMatch = markdown.match(
    /現在地:\s*\nPhase\s*(\d+)\s*\/\s*(\d+)/
  );
  const milestoneMatch = markdown.match(/次のマイルストーン:\s*\n(.+)/);

  const phases: RoadmapPhase[] = [];
  const phaseRegex =
    /^Phase\s*(\d+):\s*(.+?)\s+(完了|進行中|未着手)\s*$/gm;
  let m: RegExpExecArray | null;
  while ((m = phaseRegex.exec(markdown)) !== null) {
    phases.push({
      number: Number(m[1]),
      title: m[2].trim(),
      status: m[3] as PhaseStatus,
    });
  }

  return {
    projectName: projectMatch ? projectMatch[1].trim() : "(不明)",
    currentPhase: currentMatch ? Number(currentMatch[1]) : 0,
    totalPhases: currentMatch ? Number(currentMatch[2]) : phases.length,
    phases,
    milestone: milestoneMatch ? milestoneMatch[1].trim() : "(未設定)",
  };
}

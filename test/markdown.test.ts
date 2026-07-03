import { test } from "node:test";
import assert from "node:assert/strict";
import { extractSection, replaceSection, parseRoadmap } from "../src/lib/markdown";

test("extractSection: 見出しの本文を取り出せる", () => {
  const md = `# タイトル

## 現在地
Phase 1 着手前

## 注意事項
- 完成条件: 動くこと
`;
  assert.equal(extractSection(md, "現在地"), "Phase 1 着手前");
  assert.equal(extractSection(md, "注意事項"), "- 完成条件: 動くこと");
});

test("extractSection: 見出しが存在しない場合は空文字を返す", () => {
  const md = "# タイトル\n\n## 現在地\n本文\n";
  assert.equal(extractSection(md, "存在しない見出し"), "");
});

test("extractSection: 複数行の本文をすべて取り出せる", () => {
  const md = `## 次回やること
- タスク作成
- 一覧取得
- 完了フラグ更新

## 未解決の問題
（なし）
`;
  assert.equal(
    extractSection(md, "次回やること"),
    "- タスク作成\n- 一覧取得\n- 完了フラグ更新"
  );
});

test("replaceSection: 既存セクションの本文を置き換える", () => {
  const md = `## 現在地
古い内容

## 次回やること
- タスクA
`;
  const updated = replaceSection(md, "現在地", "新しい内容");
  assert.equal(extractSection(updated, "現在地"), "新しい内容");
  // 他のセクションは変更されない
  assert.equal(extractSection(updated, "次回やること"), "- タスクA");
});

test("replaceSection: 複数行の既存本文を過不足なく置き換える", () => {
  const md = `## 次回やること
- 古いタスクA
- 古いタスクB

## 未解決の問題
（なし）
`;
  const updated = replaceSection(md, "次回やること", "- 新タスクA\n- 新タスクB");
  assert.equal(extractSection(updated, "次回やること"), "- 新タスクA\n- 新タスクB");
  assert.equal(extractSection(updated, "未解決の問題"), "（なし）");
});

test("replaceSection: 見出しが存在しない場合は末尾に追記する", () => {
  const md = "## 現在地\n本文\n";
  const updated = replaceSection(md, "未解決の問題", "- 問題X");
  assert.equal(extractSection(updated, "現在地"), "本文");
  assert.equal(extractSection(updated, "未解決の問題"), "- 問題X");
});

test("parseRoadmap: 標準フォーマットを正しくパースできる", () => {
  const md = `Project: サンプル事業

現在地:
Phase 2 / 3

Phase 1: 要件定義 完了
Phase 2: MVP実装 進行中
Phase 3: リリース 未着手

次のマイルストーン:
MVPが動く状態

---

## ロードマップ変更
`;
  const parsed = parseRoadmap(md);
  assert.equal(parsed.projectName, "サンプル事業");
  assert.equal(parsed.currentPhase, 2);
  assert.equal(parsed.totalPhases, 3);
  assert.equal(parsed.milestone, "MVPが動く状態");
  assert.deepEqual(parsed.phases, [
    { number: 1, title: "要件定義", status: "完了" },
    { number: 2, title: "MVP実装", status: "進行中" },
    { number: 3, title: "リリース", status: "未着手" },
  ]);
});

test("parseRoadmap: CRLF改行でもフェーズ行を読み取れる", () => {
  const md =
    "Project: サンプル事業\r\n\r\n現在地:\r\nPhase 1 / 1\r\n\r\nPhase 1: MVP実装 未着手\r\n\r\n次のマイルストーン:\r\n動くこと\r\n";
  const parsed = parseRoadmap(md);
  assert.equal(parsed.phases.length, 1);
  assert.equal(parsed.phases[0].status, "未着手");
});

test("parseRoadmap: フォーマットが崩れている場合は空配列・既定値で返す(例外を投げない)", () => {
  const md = "自由に書かれたメモ\nPhase 1 は進行中だと思う\n";
  const parsed = parseRoadmap(md);
  assert.equal(parsed.projectName, "(不明)");
  assert.equal(parsed.currentPhase, 0);
  assert.deepEqual(parsed.phases, []);
  assert.equal(parsed.milestone, "(未設定)");
});

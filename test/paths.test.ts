import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "fs-extra";
import * as os from "os";
import * as path from "path";
import {
  getDevnavDir,
  getReportsDir,
  getDevnavFilePath,
  devnavExists,
  readDevnavFile,
  FILE_NAMES,
} from "../src/lib/paths";

function makeTempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "devnav-test-"));
}

test("getDevnavDir / getReportsDir: cwd配下の.devnavパスを返す", () => {
  const cwd = "/some/project";
  assert.equal(getDevnavDir(cwd), path.join(cwd, ".devnav"));
  assert.equal(getReportsDir(cwd), path.join(cwd, ".devnav", "reports"));
});

test("devnavExists: .devnavが存在しない場合はfalse", () => {
  const cwd = makeTempDir();
  try {
    assert.equal(devnavExists(cwd), false);
  } finally {
    fs.removeSync(cwd);
  }
});

test("devnavExists / readDevnavFile: 作成したファイルを読み取れる", () => {
  const cwd = makeTempDir();
  try {
    fs.ensureDirSync(getDevnavDir(cwd));
    fs.writeFileSync(getDevnavFilePath(FILE_NAMES.roadmap, cwd), "Project: テスト\n");

    assert.equal(devnavExists(cwd), true);
    assert.equal(readDevnavFile(FILE_NAMES.roadmap, cwd), "Project: テスト\n");
  } finally {
    fs.removeSync(cwd);
  }
});

test("readDevnavFile: ファイルが存在しない場合はnullを返す", () => {
  const cwd = makeTempDir();
  try {
    fs.ensureDirSync(getDevnavDir(cwd));
    assert.equal(readDevnavFile(FILE_NAMES.todo, cwd), null);
  } finally {
    fs.removeSync(cwd);
  }
});

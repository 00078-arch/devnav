import chalk from "chalk";

/**
 * inquirerは対話端末（TTY）がないと入力を受け取れず、
 * ERR_USE_AFTER_CLOSE のような分かりにくいエラーで異常終了する。
 * CI・非対話シェル・パイプ実行・他ツールからの自動実行などを想定し、
 * 対話コマンドの先頭で必ずこれを呼んで事前チェックする。
 */
export function assertInteractiveTerminal(commandName: string): boolean {
  if (!process.stdin.isTTY) {
    console.log(
      chalk.red(
        `devnav ${commandName} は対話式の質問に答える必要があるため、対話端末（TTY）でのみ実行できます。`
      )
    );
    console.log(
      chalk.gray(
        "非対話シェルやパイプ経由での実行、他のツールからの自動実行では動作しません。ターミナルを直接開いて実行してください。"
      )
    );
    return false;
  }
  return true;
}

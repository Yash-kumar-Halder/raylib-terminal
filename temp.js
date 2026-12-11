const { spawn } = require("node:child_process");
const readline = require("node:readline");

const shell = spawn("/bin/zsh", [], {
  stdio: ["pipe", "pipe", "pipe"],
});

const terminal = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

shell.stdout.on("data", (data) => {
  process.stdout.write(data.toString());
});

shell.stderr.on("data", (data) => {
  process.stderr.write(data.toString());
});

shell.on("close", (code) => {
  console.log(`\nShell exited with code: ${code}`);
  terminal.close();
});

terminal.setPrompt("$ ");
terminal.prompt();

terminal.on("line", (input) => {
  if (input.trim() === "exit") {
    shell.stdin.end();
    terminal.close();
    return;
  }

  shell.stdin.write(input + "\n");
  terminal.prompt();
});

terminal.on("close", () => {
  if (!shell.killed && shell.exitCode === null) {
    shell.kill();
  }
});

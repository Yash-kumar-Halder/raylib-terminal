const r = require("raylib");
const { spawn } = require("node:child_process");

const getWorkingDirectory = (entrie) => {
  const child = spawn("pwd");

  child.stdout.on("data", (chunk) => {
    entrie.cwd = chunk.toString().trim();
  });

  child.on("close", (code) => {
    entrie.isLoadingPath = false;
  });
};

const handleInput = (entrie) => {
  const char = r.GetCharPressed();

  if (char > 0) {
    entrie.command += String.fromCodePoint(char);
  }
};

const handleBackSpace = (entrie) => {
  if (r.IsKeyPressed(r.KEY_BACKSPACE))
    entrie.command = entrie.command.slice(0, -1);
};

const executeCommand = (currentEntrie, entries) => {
  if (r.IsKeyPressed(r.KEY_ENTER) && currentEntrie.command.length > 0) {
    const [commandName, ...arg] = currentEntrie.command.split(" ");

    const child = spawn(commandName, [...arg]);

    child.stdout.on("data", (chunk) => {
      currentEntrie.output += chunk.toString();
    });

    child.on("close", (code) => {
      currentEntrie.output += "Process exit:" + code.toString();
      entries.push({ command: "", output: "" });
    });
  }
};

const handlePrompt = (tab) => {
  const { entries } = tab;

  const currentEntrie = entries.at(-1);

  if (!currentEntrie.cwd && !currentEntrie.isLoadingPath) {
    currentEntrie.isLoadingPath = true;
  }

  getWorkingDirectory(currentEntrie);

  handleInput(currentEntrie);

  handleBackSpace(currentEntrie);

  executeCommand(currentEntrie, entries);
};

module.exports = {
  handlePrompt,
};

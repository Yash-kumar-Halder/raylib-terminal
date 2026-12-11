const r = require("raylib");
const { spawn } = require("node:child_process");

const getWorkingDirectory = (currentPrompt) => {
  const child = spawn("pwd");

  child.stdout.on("data", (chunk) => {
    currentPrompt.path = chunk.toString().trim();
  });

  child.on("close", (code) => {
    currentPrompt.isLoadingPath = false;
  });
};

const handleInput = (prompt) => {
  const char = r.GetCharPressed();

  if (char > 0) {
    prompt.command += String.fromCodePoint(char);
  }
};

const handleBackSpace = (prompt) => {
  if (r.IsKeyPressed(r.KEY_BACKSPACE))
    prompt.command = prompt.command.slice(0, -1);
};

const executeCommand = (currentPrompt, prompts) => {
  if (r.IsKeyPressed(r.KEY_ENTER) && currentPrompt.command.length > 0) {
    const [commandName, ...arg] = currentPrompt.command.split(" ");

    const child = spawn(commandName, [...arg]);

    child.stdout.on("data", (chunk) => {
      currentPrompt.output += chunk.toString();
    });

    child.on("close", (code) => {
      currentPrompt.output += "Process exit:" + code.toString();
      prompts.push({ command: "", output: "" });
    });
  }
};

const handlePrompt = (data) => {
  const { prompts } = data;

  const currentPrompt = prompts.at(-1);

  if (!currentPrompt.path && !currentPrompt.isLoadingPath) {
    currentPrompt.isLoadingPath = true;
  }

  getWorkingDirectory(currentPrompt);

  handleInput(currentPrompt);

  handleBackSpace(currentPrompt);

  executeCommand(currentPrompt, prompts);
};

module.exports = {
  handlePrompt,
};

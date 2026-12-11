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

const handlePrompt = (data) => {
  const { prompts } = data;

  const currentPrompt = prompts.at(-1);
  const char = r.GetCharPressed();

  getWorkingDirectory(currentPrompt);

  if (!currentPrompt.path && !currentPrompt.isLoadingPath) {
    currentPrompt.isLoadingPath = true;
  }

  if (char > 0) {
    prompts.at(-1).command += String.fromCodePoint(char);
  }

  if (r.IsKeyPressed(r.KEY_BACKSPACE))
    prompts.at(-1).command = prompts.at(-1).command.slice(0, -1);

  if (r.IsKeyPressed(r.KEY_ENTER) && prompts.at(-1).command.length > 0) {
    const [commandName, ...arg] = currentPrompt.command.split(" ");

    const child = spawn(commandName, [...arg]);

    child.stdout.on("data", (chunk) => {
      currentPrompt.output += chunk.toString();
    });
    child.on("close", (code) => {
      currentPrompt.output += "Process exit:" + code.toString();
    });

    prompts.push({ command: "", output: "" });
  }
};

module.exports = {
  handlePrompt,
};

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

const handleEntries = (tab) => {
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

const isPressedOpenNewTab = () =>
  r.IsKeyPressed(r.KEY_T) && r.IsKeyDown(r.KEY_LEFT_SUPER);

const isPressedCloseTab = () =>
  r.IsKeyPressed(r.KEY_W) && r.IsKeyDown(r.KEY_LEFT_SUPER);

const isPressedSwitchTab = () =>
  r.IsKeyDown(r.KEY_LEFT_ALT) && r.IsKeyPressed(r.KEY_TAB);

const openNewTab = (world) => {
  world.tabs.push({
    cwd: null,
    input: "",
    entries: [{ command: "", output: "", cwd: null, isLoadingPath: false }],
  });
  world.activeTab = world.tabs.length - 1;
};

const closeTab = (world) => {
  world.tabs.splice(world.activeTab, 1);
  world.activeTab = Math.max(0, world.activeTab - 1);
};

const switchTab = (world) => {
  world.activeTab = (world.activeTab + 1) % world.tabs.length;
};

const getTabName = (tab, tabWidth) => {
  const maxChar = Math.floor(tabWidth / 15);
  return tab.entries.at(-1).cwd?.slice(-maxChar)?.padStart(12, ".") || "Node";
};

module.exports = {
  handleEntries,
  closeTab,
  openNewTab,
  switchTab,
  isPressedCloseTab,
  isPressedOpenNewTab,
  isPressedSwitchTab,
  getTabName,
};

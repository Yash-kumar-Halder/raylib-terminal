const r = require("raylib");
const Palatte = require("./palatte");
const { handlePrompt } = require("./prompt");

const initWindow = (window) => {
  r.SetTraceLogLevel(r.LOG_NONE);
  r.InitWindow(window.width, window.height, window.title);
  r.SetTargetFPS(window.FPS);
};

const update = (world) => {
  const { tabs, activeTab } = world;
  handlePrompt(tabs[activeTab]);

  if (r.IsKeyPressed(r.KEY_T) && r.IsKeyDown(r.KEY_LEFT_SUPER)) {
    world.activeTab = world.activeTab + 1;
    if (world.tabs.length - 1 < world.activeTab) {
      world.tabs.push({
        prompts: [
          { command: "", output: "", path: null, isLoadingPath: false },
        ],
      });
    }
  }
  if (r.IsKeyPressed(r.KEY_W) && r.IsKeyDown(r.KEY_LEFT_SUPER)) {
    world.tabs.splice(world.activeTab, 1);
    world.activeTab--;
  }
  if (r.IsKeyDown(r.KEY_LEFT_ALT) && r.IsKeyPressed(r.KEY_TAB)) {
    world.activeTab = (world.activeTab + 1) % world.tabs.length;
  }
};

const drawTabs = (font, t, activeTab) => {
  const tabs = { ...t };
  const tabWidth = r.GetScreenWidth() / t.length;
  const tabHeight = 30;
  const gap = 5;

  for (let i = 0; i < t.length; i++) {
    const tabColor = i === activeTab ? Palatte.activeTab : Palatte.tab;
    const maxChar = Math.floor(tabWidth / 15);
    const tabName =
      tabs[0].prompts.at(-1).path?.slice(-maxChar)?.padStart(12, ".") || "Node";
    const tabNameX =
      tabWidth * i + gap * i + (tabWidth - tabName.length * 10) / 2;

    r.DrawRectangle(tabWidth * i + gap * i, 10, tabWidth, tabHeight, tabColor);
    r.DrawTextEx(font, tabName, { x: tabNameX, y: 10 }, 22, 2, r.WHITE);
  }
};

const drawPrompts = (font, data) => {
  const { prompts } = data;
  const LINE_HEIGHT = 40;
  const offset = 40;
  let currentY = 10 + offset;

  for (let i = 0; i < prompts.length - 1; i++) {
    r.DrawTextEx(
      font,
      `$: ${prompts[i].path}`,
      { x: 30, y: currentY },
      32,
      2,
      Palatte.path,
    );
    currentY += LINE_HEIGHT;
    r.DrawTextEx(
      font,
      `${prompts[i].command}`,
      { x: 30, y: currentY },
      32,
      2,
      r.WHITE,
    );
    currentY += LINE_HEIGHT;

    const outputLines = prompts[i].output.split("\n");
    for (let i = 0; i < outputLines.length; i++) {
      r.DrawTextEx(
        font,
        `${outputLines[i]}`,
        { x: 30, y: currentY },
        32,
        2,
        r.WHITE,
      );

      currentY += LINE_HEIGHT;
    }
  }
  r.DrawTextEx(
    font,
    `$: ${prompts.at(-1).path}`,
    { x: 30, y: currentY },
    32,
    2,
    Palatte.path,
  );
  currentY += LINE_HEIGHT;
  const promptSymbol = String.fromCodePoint(0x003e);

  r.DrawTextEx(
    font,
    `${promptSymbol} ${prompts.at(-1).command}`,
    { x: 30, y: currentY },
    32,
    2,
    r.WHITE,
  );
  let currentX = 70 + prompts.at(-1).command.length * 16;
  r.DrawRectangle(currentX, currentY + 4, 4, 25, r.SKYBLUE);
};

const draw = (world) => {
  const { tabs, activeTab } = world;
  r.BeginDrawing();
  r.ClearBackground(Palatte.bg);

  drawPrompts(world.font, tabs[activeTab]);
  drawTabs(world.font, tabs, activeTab);
  r.EndDrawing();
};

const loop = (world) => {
  const frame = () => {
    if (r.WindowShouldClose()) {
      r.CloseWindow();
      return;
    }

    update(world);
    draw(world);

    setImmediate(frame);
  };

  frame();
};

module.exports = { initWindow, loop };

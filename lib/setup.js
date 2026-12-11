const r = require("raylib");
const Palatte = require("./palatte");
const {
  handleEntries,
  closeTab,
  openNewTab,
  isPressedCloseTab,
  isPressedOpenNewTab,
  switchTab,
  isPressedSwitchTab,
  getTabName,
} = require("./cli.handler.");

const initWindow = (window) => {
  r.SetTraceLogLevel(r.LOG_NONE);
  r.InitWindow(window.width, window.height, window.title);
  r.SetTargetFPS(window.FPS);
};

const update = (world) => {
  const { tabs, activeTab } = world;

  world.timer += r.GetFrameTime();
  if (world.timer >= world.delay) {
    world.timer = 0;
    world.animationFrame = (world.animationFrame + 1) % 25;
  }
  handleEntries(tabs[activeTab]);

  isPressedOpenNewTab() && openNewTab(world);
  isPressedCloseTab() && closeTab(world);
  isPressedSwitchTab() && switchTab(world);
};

const drawTabs = (font, t, activeTab) => {
  const tabs = { ...t };
  const gap = 5;
  const tabWidth = (r.GetScreenWidth() - t.length * gap) / t.length;
  const tabHeight = 30;

  for (let i = 0; i < t.length; i++) {
    const tabColor = i === activeTab ? Palatte.activeTab : Palatte.tab;

    const tabName = getTabName(tabs[i], tabWidth);
    const tabNamePosition =
      tabWidth * i + gap * i + (tabWidth - tabName.length * 10) / 2;

    const rec = {
      x: tabWidth * i + gap * i,
      y: 10,
      width: tabWidth,
      height: tabHeight,
    };

    r.DrawRectangleRounded(rec, 20, 20, tabColor);
    r.DrawTextEx(font, tabName, { x: tabNamePosition, y: 13 }, 22, 2, r.WHITE);
  }
};

const drawCWD = (x, y, font, cwd) => {
  r.DrawTextEx(font, `$: ${cwd}`, { x, y }, 32, 2, Palatte.cwd);
};

const drawCommand = (x, y, font, command) => {
  const rightArrowSymbol = String.fromCodePoint(0x003e);
  r.DrawTextEx(
    font,
    `${rightArrowSymbol} ${command}`,
    { x, y },
    32,
    2,
    r.WHITE,
  );
};

const drawCursor = (x, y, animationFrame) => {
  r.DrawRectangle(x, y + 4, 4, 25, r.SKYBLUE);
};

const drawOutPut = (entrie, x, y, LINE_HEIGHT, font) => {
  const outputLines = entrie.output.split("\n");
  for (let i = 0; i < outputLines.length; i++) {
    r.DrawTextEx(font, `${outputLines[i]}`, { x, y }, 32, 2, r.WHITE);
    y += LINE_HEIGHT;
  }
  return outputLines.length;
};

const drawEntries = (font, data, animationFrame) => {
  const { entries } = data;
  const LINE_HEIGHT = 40;
  const offset = 40;
  let currentY = 10 + offset;

  for (let i = 0; i < entries.length - 1; i++) {
    drawCWD(30, currentY, font, entries[i].cwd);
    currentY += LINE_HEIGHT;
    drawCommand(30, currentY, font, entries[i].command, font);
    currentY += LINE_HEIGHT;
    const lines = drawOutPut(entries[i], 30, currentY, LINE_HEIGHT, font);
    currentY += LINE_HEIGHT * lines;
  }
  drawCWD(30, currentY, font, entries.at(-1).cwd);
  currentY += LINE_HEIGHT;

  drawCommand(30, currentY, font, entries.at(-1).command);

  let currentX = 65 + entries.at(-1).command.length * 16;
  drawCursor(currentX, currentY, animationFrame);
};

const draw = (world) => {
  const { tabs, activeTab } = world;
  r.BeginDrawing();
  r.ClearBackground(Palatte.bg);

  drawEntries(world.font, tabs[activeTab], world.animationFrame);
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

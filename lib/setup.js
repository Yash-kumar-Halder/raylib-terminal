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

  handleEntries(tabs[activeTab]);

  isPressedOpenNewTab() && openNewTab(world);
  isPressedCloseTab() && closeTab(world);
  isPressedSwitchTab() && switchTab(world);
};

const drawTabs = (font, t, activeTab) => {
  const tabs = { ...t };
  const tabWidth = r.GetScreenWidth() / t.length;
  const tabHeight = 30;
  const gap = 5;

  for (let i = 0; i < t.length; i++) {
    const tabColor = i === activeTab ? Palatte.activeTab : Palatte.tab;

    const tabName = getTabName(tabs[i], tabWidth);
    const tabNamePosition =
      tabWidth * i + gap * i + (tabWidth - tabName.length * 10) / 2;

    r.DrawRectangle(tabWidth * i + gap * i, 10, tabWidth, tabHeight, tabColor);
    r.DrawTextEx(font, tabName, { x: tabNamePosition, y: 10 }, 22, 2, r.WHITE);
  }
};

const drawCWD = (x, y, font, cwd) => {
  r.DrawTextEx(font, `$: ${cwd}`, { x, y }, 32, 2, Palatte.cwd);
};
const drawCommand = (x, y, font, command) => {
  r.DrawTextEx(font, `${command}`, { x, y }, 32, 2, r.WHITE);
};

const drawOutPut = (entrie, x, y, LINE_HEIGHT, font) => {
  const outputLines = entrie.output.split("\n");
  for (let i = 0; i < outputLines.length; i++) {
    r.DrawTextEx(font, `${outputLines[i]}`, { x, y }, 32, 2, r.WHITE);

    y += LINE_HEIGHT;
  }
  return y;
};

const drawEntries = (font, data) => {
  const { entries } = data;
  const LINE_HEIGHT = 40;
  const offset = 40;
  let currentY = 10 + offset;

  for (let i = 0; i < entries.length - 1; i++) {
    drawCWD(30, currentY, font, entries[i].cwd);
    currentY += LINE_HEIGHT;
    drawCommand(30, currentY, font, entries[i].command, font);
    currentY += LINE_HEIGHT;
    currentY = drawOutPut(entries[i], 30, currentY, LINE_HEIGHT, font);
  }
  r.DrawTextEx(
    font,
    `$: ${entries.at(-1).cwd}`,
    { x: 30, y: currentY },
    32,
    2,
    Palatte.cwd,
  );
  currentY += LINE_HEIGHT;
  const rightArrowSymbol = String.fromCodePoint(0x003e);

  r.DrawTextEx(
    font,
    `${rightArrowSymbol} ${entries.at(-1).command}`,
    { x: 30, y: currentY },
    32,
    2,
    r.WHITE,
  );
  let currentX = 70 + entries.at(-1).command.length * 16;
  r.DrawRectangle(currentX, currentY + 4, 4, 25, r.SKYBLUE);
};

const draw = (world) => {
  const { tabs, activeTab } = world;
  r.BeginDrawing();
  r.ClearBackground(Palatte.bg);

  drawEntries(world.font, tabs[activeTab]);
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

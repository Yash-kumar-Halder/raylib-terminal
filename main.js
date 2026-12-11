const r = require("raylib");
const { initWindow, loop } = require("./lib/setup");

const main = () => {
  const world = {
    window: {
      width: 1600,
      height: 900,
      title: "Raylib",
      FPS: 60,
    },
    tabs: [
      {
        cwd: null,
        input: "",
        entries: [{ command: "", output: "", cwd: null, isLoadingPath: false }],
      },
    ],

    activeTab: 0,
    timer: 0,
    delay: 0.04,
    animationFrame: 0,
  };
  initWindow(world.window);
  world.font = r.LoadFont("./assets/RobotoMono-VariableFont_wght.ttf");

  loop(world);
};

main();

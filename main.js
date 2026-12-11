const r = require("raylib");
const { initWindow, loop } = require("./lib/setup");

const main = () => {
  const world = {
    window: {
      width: 1600,
      height: 900,
      title: "Raylib",
      FPS: 20,
    },
    // prompts: [
    //   { command: "yash \n halder", output: "" },
    //   // { command: "Subha \n Das", output: "" },
    // ],
    tabs: [
      {
        prompts: [
          { command: "", output: "", path: null, isLoadingPath: false },
        ],
      },
    ],

    activeTab: 0,
  };
  initWindow(world.window);
  world.font = r.LoadFont("./assets/RobotoMono-VariableFont_wght.ttf");

  loop(world);
};

main();

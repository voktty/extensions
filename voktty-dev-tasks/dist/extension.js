"use strict";

var LIST_COMMAND = "pnpm run; cargo metadata --no-deps --format-version 1 2>&1; exit 0";
var TASKS = {
  test: "pnpm test",
  checkTypes: "pnpm check-types",
  lint: "pnpm lint",
  build: "pnpm build"
};

function errorMessage(error) {
  return error && error.message ? error.message : String(error);
}

async function listTasks(voktty) {
  return voktty.terminal.execute(LIST_COMMAND);
}

async function runTask(voktty, args) {
  var requested = args && (args.task || args.name);
  var command = requested ? TASKS[requested] : undefined;
  if (!command) {
    return {
      error: "Tarea no permitida",
      available: Object.keys(TASKS)
    };
  }
  return {
    task: requested,
    output: await voktty.terminal.execute(command)
  };
}

module.exports = {
  activate: function (context, voktty) {
    var listCommand = voktty.commands.registerCommand("voktty.devTasks.list", async function () {
      try {
        var output = await listTasks(voktty);
        voktty.window.showInformationMessage(output.slice(0, 3500));
      } catch (error) {
        voktty.window.showErrorMessage("No se pudieron descubrir las tareas: " + errorMessage(error));
      }
    });

    var listTool = voktty.ai.registerTool({
      name: "voktty_list_dev_tasks",
      description: "Muestra los scripts pnpm y la metadata Cargo del workspace activo. Solo realiza lecturas.",
      execute: async function () {
        try {
          return await listTasks(voktty);
        } catch (error) {
          return { error: errorMessage(error) };
        }
      }
    });

    var runTool = voktty.ai.registerTool({
      name: "voktty_run_dev_task",
      description: "Ejecuta una tarea permitida del workspace activo. Las tareas disponibles son test, checkTypes, lint y build.",
      execute: async function (args) {
        try {
          return await runTask(voktty, args);
        } catch (error) {
          return { error: errorMessage(error) };
        }
      }
    });

    context.subscriptions.push(listCommand, listTool, runTool);
  }
};

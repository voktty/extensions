"use strict";

var SNAPSHOT_COMMAND = "git status --short --branch; git diff --stat; git log -5 --oneline; exit 0";

function errorMessage(error) {
  return error && error.message ? error.message : String(error);
}

function getSnapshot(voktty) {
  return voktty.terminal.execute(SNAPSHOT_COMMAND);
}

module.exports = {
  activate: function (context, voktty) {
    var command = voktty.commands.registerCommand("voktty.gitFlow.snapshot", async function () {
      try {
        var output = await getSnapshot(voktty);
        voktty.window.showInformationMessage(output.slice(0, 3500));
      } catch (error) {
        voktty.window.showErrorMessage("No se pudo consultar Git: " + errorMessage(error));
      }
    });

    var tool = voktty.ai.registerTool({
      name: "voktty_git_snapshot",
      description: "Resume la rama, cambios locales y ultimos commits del repositorio activo. Solo realiza lecturas.",
      execute: async function () {
        try {
          return await getSnapshot(voktty);
        } catch (error) {
          return { error: errorMessage(error) };
        }
      }
    });

    context.subscriptions.push(command, tool);
  }
};

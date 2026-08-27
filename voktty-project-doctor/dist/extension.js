"use strict";

var DOCTOR_COMMAND = "git --version; php --version; node --version; pnpm --version; cargo --version; rustc --version; docker --version; python --version; exit 0";

function errorMessage(error) {
  return error && error.message ? error.message : String(error);
}

function runDoctor(voktty) {
  return voktty.terminal.execute(DOCTOR_COMMAND);
}

module.exports = {
  activate: function (context, voktty) {
    var command = voktty.commands.registerCommand("voktty.projectDoctor.run", async function () {
      try {
        var output = await runDoctor(voktty);
        voktty.window.showInformationMessage(output.slice(0, 3500));
      } catch (error) {
        voktty.window.showErrorMessage("No se pudo revisar el entorno: " + errorMessage(error));
      }
    });

    var tool = voktty.ai.registerTool({
      name: "voktty_project_doctor",
      description: "Comprueba versiones y disponibilidad de herramientas de desarrollo en el workspace activo. Solo realiza lecturas.",
      execute: async function () {
        try {
          return await runDoctor(voktty);
        } catch (error) {
          return { error: errorMessage(error) };
        }
      }
    });

    context.subscriptions.push(command, tool);
  }
};

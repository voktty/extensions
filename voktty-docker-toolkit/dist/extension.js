"use strict";

var DOCKER_COMMAND = "docker version --format \"Client {{.Client.Version}} Server {{.Server.Version}}\"; docker ps --all --format \"{{.Names}}\\t{{.Status}}\\t{{.Image}}\"; docker compose ps; exit 0";

function errorMessage(error) {
  return error && error.message ? error.message : String(error);
}

function getStatus(voktty) {
  return voktty.terminal.execute(DOCKER_COMMAND);
}

module.exports = {
  activate: function (context, voktty) {
    var command = voktty.commands.registerCommand("voktty.docker.status", async function () {
      try {
        var output = await getStatus(voktty);
        voktty.window.showInformationMessage(output.slice(0, 3500));
      } catch (error) {
        voktty.window.showErrorMessage("No se pudo consultar Docker: " + errorMessage(error));
      }
    });

    var tool = voktty.ai.registerTool({
      name: "voktty_docker_status",
      description: "Consulta versiones, contenedores y servicios Compose del workspace activo. Solo realiza lecturas.",
      execute: async function () {
        try {
          return await getStatus(voktty);
        } catch (error) {
          return { error: errorMessage(error) };
        }
      }
    });

    context.subscriptions.push(command, tool);
  }
};

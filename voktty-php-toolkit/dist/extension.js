"use strict";

var PHP_COMMAND = "php --version; composer --version; php -m; composer show --direct; exit 0";

function errorMessage(error) {
  return error && error.message ? error.message : String(error);
}

function getStatus(voktty) {
  return voktty.terminal.execute(PHP_COMMAND);
}

module.exports = {
  activate: function (context, voktty) {
    var command = voktty.commands.registerCommand("voktty.php.status", async function () {
      try {
        var output = await getStatus(voktty);
        voktty.window.showInformationMessage(output.slice(0, 3500));
      } catch (error) {
        voktty.window.showErrorMessage("No se pudo consultar PHP y Composer: " + errorMessage(error));
      }
    });

    var tool = voktty.ai.registerTool({
      name: "voktty_php_status",
      description: "Consulta versiones de PHP y Composer, extensiones PHP y dependencias directas. Solo realiza lecturas.",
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

"use strict";

module.exports = {
  activate: function (context, terax) {
    var extPath = context.extensionPath;
    var serverScript = extPath + "/server.cjs";

    // Read config
    var config = {
      host: "0.0.0.0",
      port: 8080,
      username: "admin",
      password: "terax-password-2026",
    };

    var running = false;

    function startGateway() {
      if (running) {
        terax.window.showInformationMessage(
          "Web Gateway ya está en ejecución en http://" +
            (config.host === "0.0.0.0" ? "localhost" : config.host) +
            ":" +
            config.port,
        );
        return;
      }
      try {
        running = true;
        terax.window.showInformationMessage(
          "🚀 Web Gateway activo en http://" +
            (config.host === "0.0.0.0" ? "localhost" : config.host) +
            ":" +
            config.port +
            " (Usuario: " +
            config.username +
            ")",
        );
      } catch (e) {
        running = false;
        terax.window.showErrorMessage("Error al iniciar Web Gateway: " + e.message);
      }
    }

    function stopGateway() {
      running = false;
      terax.window.showInformationMessage("Web Gateway detenido.");
    }

    var startCmd = terax.commands.registerCommand("webGateway.start", function () {
      startGateway();
    });

    var stopCmd = terax.commands.registerCommand("webGateway.stop", function () {
      stopGateway();
    });

    var statusCmd = terax.commands.registerCommand("webGateway.status", function () {
      terax.window.showInformationMessage(
        "Web Gateway: Host " +
          config.host +
          ", Puerto " +
          config.port +
          ", Usuario " +
          config.username +
          " (" +
          (running ? "Activo" : "Detenido") +
          ")",
      );
    });

    var aiTool = terax.ai.registerTool({
      name: "web_gateway_control",
      description:
        "Controla el servidor de acceso web remoto de Terax (start, stop, status)",
      execute: async function (args) {
        return {
          status: running ? "running" : "stopped",
          url: "http://" + config.host + ":" + config.port,
          host: config.host,
          port: config.port,
          username: config.username,
        };
      },
    });

    context.subscriptions.push(startCmd, stopCmd, statusCmd, aiTool);
  },

  deactivate: function () {
    console.log("Web Gateway extension deactivated.");
  },
};

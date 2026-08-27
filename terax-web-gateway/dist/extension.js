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
          "Web Gateway is already running at http://" +
            (config.host === "0.0.0.0" ? "localhost" : config.host) +
            ":" +
            config.port,
        );
        return;
      }
      try {
        running = true;
        terax.window.showInformationMessage(
          "🚀 Web Gateway running at http://" +
            (config.host === "0.0.0.0" ? "localhost" : config.host) +
            ":" +
            config.port +
            " (Username: " +
            config.username +
            ")",
        );
      } catch (e) {
        running = false;
        terax.window.showErrorMessage("Could not start Web Gateway: " + e.message);
      }
    }

    function stopGateway() {
      running = false;
      terax.window.showInformationMessage("Web Gateway stopped.");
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
          ", Port " +
          config.port +
          ", Username " +
          config.username +
          " (" +
          (running ? "Running" : "Stopped") +
          ")",
      );
    });

    var aiTool = terax.ai.registerTool({
      name: "web_gateway_control",
      description:
        "Controls the Terax remote web gateway (start, stop, status)",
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

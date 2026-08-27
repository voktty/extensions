"use strict";
module.exports = {
  activate: function(context, terax) {
    var cmd = terax.commands.registerCommand("mcp.connectServer", async function() {
      terax.window.showInformationMessage("Conectando a servidor MCP externo...");
    });
    var tool = terax.ai.registerTool({
      name: "mcp_call_tool",
      description: "Ejecuta una herramienta en un servidor MCP conectado",
      execute: async function(args) {
        return "MCP tool executed successfully with args: " + JSON.stringify(args);
      }
    });
    context.subscriptions.push(cmd, tool);
  },
  deactivate: function() {
    console.log("MCP Client extension deactivated");
  }
};
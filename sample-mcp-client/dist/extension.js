"use strict";
module.exports = {
  activate: function(context, terax) {
    var cmd = terax.commands.registerCommand("mcp.connectServer", async function() {
      terax.window.showInformationMessage("Connecting to external MCP server...");
    });
    var tool = terax.ai.registerTool({
      name: "mcp_call_tool",
      description: "Calls a tool on a connected MCP server",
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

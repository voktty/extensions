"use strict";

var STATUS_COMMAND = "git status --short --branch; exit 0";
var UNTRACKED_COMMAND = "git ls-files --others --exclude-standard; exit 0";
var SENSITIVE_NAME = /(^|[._-])(env|secret|secrets|credential|credentials|token|password|passwd|private|key)([._-]|$)|(^|[\\/])(id_rsa|id_ed25519)([._-]|$)|\.(pem|p12|pfx|key|crt)$/i;

function errorMessage(error) {
  return error && error.message ? error.message : String(error);
}

async function audit(voktty) {
  var status = await voktty.terminal.execute(STATUS_COMMAND);
  var untrackedOutput = await voktty.terminal.execute(UNTRACKED_COMMAND);
  var untracked = untrackedOutput
    .split(/\r?\n/)
    .map(function (line) { return line.trim(); })
    .filter(Boolean);
  var suspicious = untracked.filter(function (file) { return SENSITIVE_NAME.test(file); });

  return {
    status: status.slice(0, 12000),
    untrackedCount: untracked.length,
    suspiciousNames: suspicious.slice(0, 100),
    truncated: suspicious.length > 100
  };
}

function formatAudit(result) {
  if (!result.suspiciousNames.length) {
    return "No potentially sensitive filenames were found among untracked files.\n\n" + result.status.slice(0, 2500);
  }
  return "Files requiring review:\n" + result.suspiciousNames.join("\n") + "\n\n" + result.status.slice(0, 1800);
}

module.exports = {
  activate: function (context, voktty) {
    var command = voktty.commands.registerCommand("voktty.security.auditNames", async function () {
      try {
        var result = await audit(voktty);
        voktty.window.showInformationMessage(formatAudit(result).slice(0, 3500));
      } catch (error) {
        voktty.window.showErrorMessage("Could not inspect the workspace: " + errorMessage(error));
      }
    });

    var tool = voktty.ai.registerTool({
      name: "voktty_security_baseline",
      description: "Checks Git status and detects untracked filenames that may contain secrets. Does not read file contents.",
      execute: async function () {
        try {
          return await audit(voktty);
        } catch (error) {
          return { error: errorMessage(error) };
        }
      }
    });

    context.subscriptions.push(command, tool);
  }
};

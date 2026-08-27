# MCP Client (Sample Extension)

Small reference extension for learning how an extension can connect to an
external Model Context Protocol (MCP) server and expose one of its tools to the
Voktty agent.

This folder is intentionally a sample. Use it to study the manifest entries in
`package.json`:

- `MCP: Connect Server` contributes a command to the command palette.
- `mcp_call_tool` contributes an AI tool for calling an external MCP tool.

Add the connection lifecycle, validation, and approval checks required by your
own integration before using this as production code.

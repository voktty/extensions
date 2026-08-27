# Voktty Development Tasks

Reference extension for discovering common workspace tasks.

The `Voktty: Show project tasks` command only reads pnpm scripts and Cargo
metadata. The agent also receives the `test`, `checkTypes`, `lint`, and
`build` tasks; those actions require tool approval and are limited to that
allowlist.

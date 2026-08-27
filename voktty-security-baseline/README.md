# Voktty Security Baseline

Read-only example for basic Git security hygiene.

It checks repository status and only inspects the names of untracked files. It
looks for patterns such as `.env`, `token`, `password`, `credentials`,
private keys, and certificates. It never opens or reads file contents and does
not modify Git.

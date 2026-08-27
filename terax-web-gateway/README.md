# Terax Web Gateway (Remote Access Example)

Reference extension that exposes the terminal, file explorer, and workspace
through a web interface. It is a larger example showing configuration,
multiple commands, authentication, and a service lifecycle.

## Configuration (`config.json`)

The `config.json` file in the extension directory controls the web server:

```json
{
  "host": "0.0.0.0",
  "port": 8080,
  "username": "admin",
  "password": "change-this-password",
  "autoStart": true
}
```

- `host`: use `127.0.0.1` or `localhost` for local-only access. Use
  `0.0.0.0` only when access from another device on the network is intended.
- `port`: HTTP port used by the gateway.
- `username` and `password`: credentials required by the web interface.
- `autoStart`: starts the gateway automatically when the extension loads.

## Commands

- `Web Gateway: Start Web Server`
- `Web Gateway: Stop Web Server`
- `Web Gateway: Show Status and URL`
- `Web Gateway: Open in Browser`

The `web_gateway_control` AI tool can query the gateway status or start and
stop the service through Voktty's normal approval flow.

## Security notes

This is a learning and compatibility example. Do not expose it to the public
internet without adding the authentication, transport security, and network
controls appropriate for your environment. Change the example password before
running it.

Some existing identifiers in this folder still use the older Terax name; the
example is kept here to illustrate a larger Voktty extension structure.

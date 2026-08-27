# 🌐 Terax Web Gateway (Remote Access Extension)

Extensión modular para Terax AI que expone el terminal, explorador y entorno de trabajo a través de una interfaz web HTTP/HTTPS moderna basada en Fluent Design.

---

## ⚙️ Configuración (`config.json`)

El archivo `config.json` en la carpeta de la extensión permite personalizar los parámetros de acceso:

```json
{
  "host": "0.0.0.0",
  "port": 8080,
  "username": "admin",
  "password": "terax-password-2026",
  "autoStart": true
}
```

- **`host`**:
  - `127.0.0.1` o `localhost`: Solo accesible desde la máquina local.
  - `0.0.0.0`: Accesible desde cualquier dispositivo dentro de tu red local (LAN / Wi-Fi) o a través de VPN / Tailscale.
- **`port`**: Puerto HTTP en el que escuchará el servidor (por defecto `8080`).
- **`username`**: Usuario para autenticación web.
- **`password`**: Contraseña requerida para acceder al terminal web.

---

## 🚀 Características

1. **Terminal Web Remoto**: Ejecuta comandos en PowerShell, Bash o CMD directamente desde tu navegador en tablets, móviles u otros ordenadores.
2. **Dashboard de Métricas**: Monitorización en tiempo real de RAM, CPU, Hostname y ruta de trabajo.
3. **Autenticación Integrada**: Protección por sesión y HTTP Basic Auth con credenciales personalizadas.
4. **Comandos en Terax**:
   - `Web Gateway: Iniciar Servidor Web`
   - `Web Gateway: Detener Servidor Web`
   - `Web Gateway: Ver Estado y URL`
5. **Herramienta IA (`web_gateway_control`)**: El asistente de Terax puede consultar el estado del servidor web.

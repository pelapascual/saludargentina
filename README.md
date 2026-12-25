# Salud Argentina — Next.js Static Export + GitHub Actions Deploy

Proyecto armado con **Next.js 14 (App Router) + Tailwind CSS** configurado con `output: 'export'` para compilar a archivos estáticos ultrarrápidos y desplegarse automáticamente en cPanel vía GitHub Actions.

## Pasos de instalación (3 minutos)

1. Creá el repositorio `Saludargentina` en tu cuenta de **GitHub** (`pelapascual/Saludargentina`) y subí todos los archivos de esta carpeta.
2. En tu repositorio de GitHub, entrá a **Settings → Secrets and variables → Actions → New repository secret** y cargá estos 4 secretos de tu hosting Duplika/cPanel:
   - `FTP_SERVER`: ej. `ftp.saludargentina.com.ar` (o la IP de tu servidor)
   - `FTP_USERNAME`: tu usuario FTP de cPanel
   - `FTP_PASSWORD`: tu contraseña FTP
   - `ANTHROPIC_API_KEY` (opcional): clave de https://platform.claude.com para leer catálogos en PDF desde el superadmin. Sin ella, el resto funciona igual.
   - `FTP_SERVER_DIR`: `/beta.saludargentina.com.ar/` (y cuando pases a producción, `/public_html/`)
3. Cada vez que hagas push o presiones el botón **Actualizar Web (GitHub)** dentro de `/admin/`, GitHub compila Next.js y sube automáticamente el sitio compilado a tu carpeta de cPanel sin usar Node.js en el servidor.

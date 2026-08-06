# Instalación — SecureMarket SQL Injection Lab

Guía completa para instalar el laboratorio en **Windows**, **macOS** o **Linux** sin errores.

> Esta aplicación contiene una vulnerabilidad SQL Injection intencional. Solo debe utilizarse en equipos locales o entornos expresamente autorizados. No debe publicarse en Internet ni utilizarse para probar sistemas externos.

La aplicación escucha solo en:

```text
http://127.0.0.1:3000
```

---

## 1. Requisitos (una sola vez por máquina)

| Requisito | Detalle |
| --------- | ------- |
| Node.js | **20.9 o superior** (recomendado **22 LTS** o **24 LTS**) |
| npm | Incluido con Node.js (8+ / 10+) |
| Internet | Solo para `npm install` la primera vez |
| Disco | ~500 MB libres (dependencias + build) |

Descarga de Node.js: https://nodejs.org/

Compruebe en una terminal **nueva**:

```bash
node -v
npm -v
```

Ejemplo válido:

```text
v22.x.x   o   v24.x.x
10.x.x
```

### Herramientas de compilación (solo si `better-sqlite3` falla)

`better-sqlite3` es un módulo nativo. En la mayoría de PCs con Node LTS se instala con binarios precompilados. Si `npm install` falla al compilarlo:

**Windows**

1. Instale [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)
2. Marque la carga **Desktop development with C++**
3. Reinicie la terminal y vuelva a ejecutar `npm run lab:setup`

**macOS**

```bash
xcode-select --install
```

**Linux (Debian / Ubuntu)**

```bash
sudo apt update
sudo apt install build-essential python3
```

---

## 2. Instalación fácil (recomendado)

1. Copie o clone el proyecto a la máquina.
2. Abra una terminal **dentro** de la carpeta `securemarket-lab`.
3. Ejecute:

```bash
npm run lab:setup
npm run dev
```

4. Abra el navegador en:

```text
http://127.0.0.1:3000
```

### Qué hace `npm run lab:setup`

1. Comprueba la versión de Node.js  
2. Crea `.env.local` desde `.env.example` (si no existe)  
3. Crea la carpeta `data/`  
4. Ejecuta `npm install`  
5. Restablece la base SQLite (10 productos)  
6. Limpia los registros IAST  
7. Ejecuta `npm run lab:verify`  

**No inicia el servidor.** Eso lo hace usted con `npm run dev`.

---

## 3. Instalación manual (alternativa)

### Windows (PowerShell)

```powershell
cd ruta\a\securemarket-lab
npm install
Copy-Item .env.example .env.local
npm run lab:reset
npm run lab:verify
npm run dev
```

### macOS / Linux (Bash)

```bash
cd ruta/a/securemarket-lab
npm install
cp .env.example .env.local
npm run lab:reset
npm run lab:verify
npm run dev
```

---

## 4. Llevar el laboratorio a otra máquina

### Qué copiar

Copie o clone **todo el proyecto**, pero **no** lleve:

| No copiar | Motivo |
| --------- | ------ |
| `node_modules/` | Se reinstala según el sistema operativo |
| `.next/` | Se regenera con build / dev |
| `.env.local` | Puede contener token secreto de Aikido |
| `data/*.db` | Se recrea con `lab:reset` / `lab:setup` |
| `data/iast-traces.json` | Se regenera |

Sí debe existir en el paquete:

- `package.json` y `package-lock.json`
- `.env.example`
- `src/`, `scripts/`, `docs/`, `tests/`
- `data/.gitkeep`

### En la máquina destino

```bash
cd securemarket-lab
npm run lab:setup
npm run dev
```

### Desde Git

```bash
git clone <URL-DEL-REPOSITORIO> securemarket-lab
cd securemarket-lab
npm run lab:setup
npm run dev
```

---

## 5. Configuración por defecto (`.env.local`)

Tras el setup, el laboratorio queda listo en modo vulnerable (por defecto):

```env
LAB_MODE="VULNERABLE"
IAST_ENABLED="true"
ZEN_ENABLED="false"
AIKIDO_TOKEN=""
AIKIDO_BLOCK="false"
AIKIDO_DEBUG="false"
LAB_HOST="127.0.0.1"
LAB_PORT="3000"
```

| Variable | Efecto |
| -------- | ------ |
| `LAB_MODE` | `VULNERABLE` o `SECURE` |
| `IAST_ENABLED` | Guarda registros educativos |
| `ZEN_ENABLED` | Activa Aikido Zen (usa servidor **standalone**) |
| `AIKIDO_BLOCK` | `false` = detección, `true` = bloqueo |
| `AIKIDO_TOKEN` | Token del panel Aikido (nunca subirlo a Git) |
| `LAB_HOST` | Debe ser `127.0.0.1` |
| `LAB_PORT` | Puerto local (por defecto 3000) |

**Cualquier cambio en `.env.local` requiere reiniciar:** `Ctrl+C` y luego `npm run dev`.

---

## 6. Modos de arranque

### Sin Zen — por defecto

```env
ZEN_ENABLED="false"
```

```bash
npm run dev
```

Usa Next.js en modo desarrollo normal. Arranque rápido.

### Con Zen (cuando el docente lo indique)

```env
ZEN_ENABLED="true"
AIKIDO_TOKEN="SU_TOKEN"
AIKIDO_BLOCK="false"
```

```bash
npm run dev
```

Con Zen activo, el laboratorio arranca el **servidor standalone** (vía oficial de Aikido para Next.js).

- La **primera vez** puede ejecutar `npm run build` automáticamente (varios minutos).
- Después reutiliza `.next/standalone` y arranca más rápido.
- Si cambia mucho el código, vuelva a generar el build:

```bash
npm run build
npm run dev
```

El token de Aikido solo va en `.env.local` (nunca en Git). El docente proporcionará el token cuando haga falta.

---

## 7. Verificación

Con el servidor **apagado**:

```bash
npm run lab:verify
npm run test
```

Con el servidor **encendido** (`npm run dev` en otra terminal):

```bash
npm run lab:verify
```

Debe indicar modo actual, IAST, Zen y (si está arriba) endpoint OK.

Prueba manual:

1. http://127.0.0.1:3000 → advertencia amarilla visible  
2. http://127.0.0.1:3000/productos → buscar `1` → Laptop básica  
3. http://127.0.0.1:3000/laboratorio/registros → aparece un registro  

---

## 8. Scripts útiles

```bash
npm run lab:setup          # Instalación completa (no inicia el servidor)
npm run lab:reset          # Recrea DB + limpia registros
npm run lab:clear-traces   # Solo limpia registros
npm run lab:verify         # Comprueba estado
npm run dev                # Inicia en 127.0.0.1
npm run build              # Build standalone (+ copia Zen)
npm run test               # Pruebas unitarias
npm run lint               # ESLint
```

---

## 9. Solución de problemas

### Node incompatible / no reconocido

- Instale Node ≥ 20.9 desde https://nodejs.org/
- Cierre y abra una terminal nueva
- En Windows evite mezclar instalaciones antiguas de Node

### `npm install` falla con `better-sqlite3`

Instale las herramientas de compilación de la sección 1 y luego:

```bash
npm run lab:setup
```

O fuerce recompilación:

```bash
npm rebuild better-sqlite3
```

### Error `EPERM` / permisos en Windows

- Ejecute la terminal como usuario normal (no hace falta admin habitualmente)
- Cierre antivirus temporalmente si bloquea `node_modules`
- Borre `node_modules` y `package-lock` solo si es necesario, luego `npm run lab:setup`

### Puerto 3000 ocupado

**Windows (PowerShell):**

```powershell
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue |
  Select-Object -ExpandProperty OwningProcess -Unique |
  Where-Object { $_ -gt 0 } |
  ForEach-Object { Stop-Process -Id $_ -Force }
```

**macOS / Linux:**

```bash
lsof -ti :3000 | xargs kill -9
```

O cambie el puerto en `.env.local`:

```env
LAB_PORT="3001"
```

### Error `--r= is not allowed in NODE_OPTIONS`

Ya está corregido en este laboratorio. Si aparece:

1. No agregue usted `NODE_OPTIONS=-r ...` manualmente  
2. Use solo `npm run dev`  
3. En PowerShell: `Remove-Item Env:NODE_OPTIONS -ErrorAction SilentlyContinue`

### Aviso Zen: `ESM app needs the library preloaded`

No debería aparecer con el arranque actual (standalone). Si aparece:

1. Confirme `ZEN_ENABLED="true"`  
2. Libere el puerto 3000  
3. Ejecute `npm run build` y luego `npm run dev`

### Aviso Zen: `HTTP server but no supported web framework`

**Esperado en Next.js.** No impide el laboratorio. La protección relevante es sobre `better-sqlite3`.

### Zen no reporta ataques (solo aparece el nombre del host)

Causa frecuente: versión incompatible de `better-sqlite3`.  
Zen (`@aikidosec/firewall@1.8.35`) instrumenta **8.x–12.x**, no la 13.x.

Este laboratorio fija:

```text
better-sqlite3@12.5.0
```

Si instaló otra versión:

```bash
npm install better-sqlite3@12.5.0 --save-exact
Remove-Item -Recurse -Force .next
npm run build
npm run dev
```

Luego envíe de nuevo `GET /api/products?id=1%20OR%201=1` y revise **Attacks / Events** en Aikido (no solo la lista de hosts).

Con `AIKIDO_DEBUG="true"` la consola debe mencionar que envolvió `better-sqlite3`.

### Base de datos bloqueada (`EBUSY`)

Detenga el servidor (`Ctrl+C`) y ejecute:

```bash
npm run lab:reset
```

### Falta `.env.local`

```bash
npm run lab:setup
```

### No aparecen registros IAST

1. `IAST_ENABLED="true"` + reinicio  
2. Buscar en `/productos`  
3. Actualizar `/laboratorio/registros`  
4. `npm run lab:reset` si hace falta  

### ZAP no captura localhost

Use el navegador iniciado desde ZAP (Manual Explore) y alcance solo `http://127.0.0.1:3000` en modo **Protected**.

### SQLMap no encontrado

Instale SQLMap o ejecute `python sqlmap.py ...` desde su carpeta.  
Solo contra `http://127.0.0.1:3000/api/products`.

### `npm run lab:reset` falla dentro de tests o con el servidor abierto

Cierre `npm run dev` primero.

### Build standalone lento o falla

```bash
npm run build
```

Necesita suficiente RAM/disco. Cierre otros programas pesados.

---

## 10. Checklist final (otra máquina)

- [ ] Node.js ≥ 20.9 (`node -v`)
- [ ] Carpeta del proyecto sin `node_modules` ni `.next` viejos de otra PC
- [ ] `npm run lab:setup` terminó sin errores
- [ ] Existe `.env.local` (creado automáticamente)
- [ ] `npm run test` pasa (8 pruebas)
- [ ] `npm run dev` escucha en `127.0.0.1:3000`
- [ ] Página de inicio muestra la advertencia del laboratorio
- [ ] Búsqueda `id=1` devuelve Laptop básica
- [ ] Panel IAST muestra registros tras buscar

---

## 11. Siguiente paso

Con el laboratorio instalado y verificado, el docente indicará cada actividad en clase.
Si necesita Aikido Zen, use la sección **Con Zen** de esta misma guía y el token que le entreguen.

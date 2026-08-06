# SecureMarket SQL Injection Lab

Laboratorio educativo mínimo para la materia **Seguridad en el Desarrollo de Aplicaciones**.

Concentra una sola vulnerabilidad intencional:

```text
SQL Injection en la búsqueda de productos por identificador.
```

> Esta aplicación contiene una vulnerabilidad SQL Injection intencional. Solo debe utilizarse en equipos locales o entornos expresamente autorizados. No debe publicarse en Internet ni utilizarse para probar sistemas externos.

## Requisitos

- Node.js **20.9** o superior (recomendado 22 o 24 LTS)
- npm (incluido con Node.js)
- En caso de fallo al instalar `better-sqlite3`: herramientas de compilación C++ (ver guía de instalación)

## Instalación

```bash
npm run lab:setup
npm run dev
```

Abra:

```text
http://127.0.0.1:3000
```

Guía completa (Windows / macOS / Linux, problemas comunes, Zen):

- **[docs/INSTALACION.md](docs/INSTALACION.md)**

`lab:setup` prepara el entorno; **no** inicia el servidor. Usted arranca con `npm run dev`.

### Instalación manual

```bash
npm install
```

PowerShell:

```powershell
Copy-Item .env.example .env.local
npm run lab:reset
npm run dev
```

Bash:

```bash
cp .env.example .env.local
npm run lab:reset
npm run dev
```

## Páginas

| Ruta | Descripción |
| ---- | ----------- |
| `/` | Inicio y estado del laboratorio |
| `/productos` | Búsqueda por ID |
| `/laboratorio/registros` | Panel IAST educativo |

## Endpoint

```text
GET /api/products?id=1
```

## Modos

| Variable | Valores | Efecto |
| -------- | ------- | ------ |
| `LAB_MODE` | `VULNERABLE` / `SECURE` | Consulta concatenada o parametrizada |
| `IAST_ENABLED` | `true` / `false` | Guarda registros educativos |
| `ZEN_ENABLED` | `true` / `false` | Aikido Zen (arranque standalone) |
| `AIKIDO_BLOCK` | `true` / `false` | Bloqueo o solo detección |
| `AIKIDO_TOKEN` | token | Reporte al panel de Aikido (solo en `.env.local`, nunca en Git) |

Cualquier cambio en estas variables requiere reiniciar la aplicación.

## Scripts

```bash
npm run lab:setup
npm run dev
npm run build
npm run start
npm run test
npm run lint
npm run lab:reset
npm run lab:clear-traces
npm run lab:verify
```

## Qué no se sube a GitHub

Por seguridad y control docente, este repositorio **no incluye**:

- `.env.local` ni tokens (Aikido u otros)
- Bases SQLite ni registros IAST (se crean al hacer `lab:setup` / `lab:reset`)
- Instructivos de prácticas, guías docente/estudiante y flujos detallados

Esos materiales se entregan por el canal del curso. En el repo público solo queda la [guía de instalación](docs/INSTALACION.md).

## Para alumnos

```bash
git clone <URL-DEL-REPOSITORIO> securemarket-lab
cd securemarket-lab
npm run lab:setup
npm run dev
```

Abra http://127.0.0.1:3000

## Advertencia permanente

```text
LABORATORIO EDUCATIVO VULNERABLE
Úsese únicamente en localhost o en una red autorizada por el docente.
```

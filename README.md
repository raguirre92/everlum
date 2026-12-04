# Everlum

Sitio de Everlum. Aplicación Express (`server.js`).

## Ramas

- `main` — producción.
- `staging` — pruebas.

## Ejecutar en local

```bash
npm install
npm start
```

El servidor queda en http://localhost:3010, o en el puerto definido por la variable `PORT`.

## Registro de proyectos (`/registro-de-proyectos`)

Portal para que distribuidores y proyectistas registren proyectos. Acceso con enlace
mágico por correo (sin contraseñas) solo para contactos habilitados en Odoo.

Archivos: `lib/registro-routes.js` (rutas), `lib/registro.js` (vistas y validación),
`lib/portal-auth.js` (enlace, sesión, rate limit, correo), `lib/odoo.js` y
`lib/xmlrpc.js` (adaptador de Odoo), `data/mx-estados-municipios.json` (INEGI),
`public/js/registro.js`.

Variables de entorno:

| Variable | Uso |
| --- | --- |
| `ODOO_URL`, `ODOO_DB`, `ODOO_UID`, `ODOO_API_KEY` | Sin ellas todo corre en **dry-run**: distribuidor simulado y nada se envía a Odoo. Con ellas la búsqueda del distribuidor es real (solo lectura). |
| `REGISTRO_ODOO_WRITE=1` | Además de lo anterior, crea el `crm.lead` y el `ir.attachment` en Eversol (company_id 2). |
| `ODOO_PORTAL_FIELD` | Campo booleano de `res.partner` que habilita el acceso (por defecto `x_habilitar_portal`). |
| `REGISTRO_TEAM_ID`, `REGISTRO_USER_ID`, `REGISTRO_TAG_ID`, `REGISTRO_STAGE_ID` | Equipo, vendedor, etiqueta y etapa del lead. |
| `PORTAL_BASIC_PASSWORD` | Si existe, todas las rutas piden contraseña HTTP Basic (cualquier usuario) y se envía `X-Robots-Tag: noindex`. Para revisión interna. |
| `PORTAL_SECRET` | Firma de enlaces y sesión (mínimo 32 caracteres). Obligatorio en producción. |
| `RESEND_API_KEY`, `PORTAL_MAIL_FROM` | Envío del enlace. Sin ellas, en preview el enlace se muestra en pantalla; en producción el portal no envía. |

En producción, si Odoo no está configurado, el portal responde "no disponible".

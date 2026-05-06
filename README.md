# Postman Proyecto Final API

API local de tickets/incidencias para practicar testing con Postman y Newman.

Este proyecto acompaña el curso **Postman desde Cero** y está pensado para practicar:

- Auth con Bearer token
- CRUD de tickets
- Query params y filtros
- Tests positivos y negativos
- Ejecución con Newman
- Reportes para portfolio

## Requisitos

- Node.js 18 o superior

## Instalación

Cloná el repo:

```bash
git clone https://github.com/juantor16/postman-proyecto-final-api
cd postman-proyecto-final-api
```

Si estás usando la carpeta entregada con el curso:

```bash
cd proyecto-final-api
npm install
```

> Este proyecto no usa dependencias externas, pero `npm install` deja el flujo igual que en un proyecto real.

## Levantar API

```bash
npm start
```

Por defecto corre en:

```text
http://localhost:3001
```

Para cambiar el puerto:

```bash
PORT=3002 npm start
```

En PowerShell:

```powershell
$env:PORT=3002; npm start
```

## Health Check

```http
GET http://localhost:3001/api/final/health
```

## Credenciales

```json
{
  "email": "qa@atenea.com",
  "password": "postman123"
}
```

El login devuelve:

```text
postman-final-token
```

Usalo en requests protegidos:

```http
Authorization: Bearer postman-final-token
```

## Endpoints

```http
GET    /api/final/health
POST   /api/final/auth/login
GET    /api/final/tickets
GET    /api/final/tickets?priority=high&status=open
POST   /api/final/tickets
GET    /api/final/tickets/:id
PATCH  /api/final/tickets/:id
DELETE /api/final/tickets/:id
DELETE /api/final/tickets
```

## Postman

Importar:

```text
postman/09_Proyecto_Final_Local.postman_collection.json
postman/09_Proyecto_Final_Local.postman_environment.json
```

## Newman

Con la API levantada:

```bash
npx newman run postman/09_Proyecto_Final_Local.postman_collection.json \
  -e postman/09_Proyecto_Final_Local.postman_environment.json
```

Con reporte JSON:

```bash
npx newman run postman/09_Proyecto_Final_Local.postman_collection.json \
  -e postman/09_Proyecto_Final_Local.postman_environment.json \
  --reporters cli,json \
  --reporter-json-export report-proyecto-final.json
```

## Reiniciar datos

La collection incluye un request llamado **13 - Reset Datos Locales**.

También podés reiniciar los datos con:

```http
DELETE http://localhost:3001/api/final/tickets
Authorization: Bearer postman-final-token
```

## Estructura

```text
proyecto-final-api/
  src/server.js
  postman/
    09_Proyecto_Final_Local.postman_collection.json
    09_Proyecto_Final_Local.postman_environment.json
  docs/
    guia-alumnos.md
  package.json
  README.md
```

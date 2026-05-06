# Guía del Proyecto Final: API Testing con Postman

En esta práctica vas a usar una API local de tickets para aplicar lo que vimos en el curso:

- Requests HTTP
- Headers y auth
- Variables y environments
- Tests automatizados
- Casos negativos
- Newman desde terminal

## 1. Clonar el repo

```bash
git clone https://github.com/juantor16/postman-proyecto-final-api
cd postman-proyecto-final-api
```

Si descargaste el material del curso completo, entrá a la carpeta:

```bash
cd proyecto-final-api
```

## 2. Instalar dependencias

```bash
npm install
```

Este proyecto no usa dependencias externas, pero dejamos este paso porque es el flujo normal en proyectos Node.

## 3. Levantar la API

```bash
npm start
```

La API queda disponible en:

```text
http://localhost:3001
```

Probá el health check:

```http
GET http://localhost:3001/api/final/health
```

Respuesta esperada:

```json
{
  "status": "ok"
}
```

## 4. Importar en Postman

Importá estos dos archivos:

```text
postman/09_Proyecto_Final_Local.postman_collection.json
postman/09_Proyecto_Final_Local.postman_environment.json
```

Después seleccioná el environment:

```text
Proyecto Final Local - Tickets API
```

## 5. Variables importantes

```text
baseUrl = http://localhost:3001
token = se guarda automáticamente al hacer login
ticketId = se guarda automáticamente al crear un ticket
```

No copies el token ni el ID a mano. La collection los guarda con scripts de Postman.

## 6. Credenciales de login

```json
{
  "email": "qa@atenea.com",
  "password": "postman123"
}
```

El login devuelve un token:

```text
postman-final-token
```

Los requests protegidos usan:

```http
Authorization: Bearer {{token}}
```

## 7. Flujo de la collection

La collection corre este flujo:

1. Health check
2. Login y guardado de token
3. Listar tickets
4. Filtrar tickets
5. Crear ticket
6. Obtener ticket creado
7. Actualizar ticket
8. Cerrar ticket
9. Probar request sin token
10. Probar body inválido
11. Probar ticket inexistente
12. Probar conflicto al modificar ticket cerrado
13. Resetear datos

## 8. Correr con Newman

Con la API levantada:

```bash
npx newman run postman/09_Proyecto_Final_Local.postman_collection.json \
  -e postman/09_Proyecto_Final_Local.postman_environment.json
```

Resultado esperado:

```text
13 requests
30 assertions
0 failed
```

## 9. Generar reporte JSON

```bash
npx newman run postman/09_Proyecto_Final_Local.postman_collection.json \
  -e postman/09_Proyecto_Final_Local.postman_environment.json \
  --reporters cli,json \
  --reporter-json-export report-proyecto-final.json
```

## 10. Errores comunes

**Newman no encuentra la collection o environment**

Revisá desde qué carpeta estás parado. Si usás rutas como `postman/...`, tenés que estar dentro de la carpeta del proyecto:

```bash
cd postman-proyecto-final-api
```

**La API no responde**

Verificá que esté levantada:

```bash
npm start
```

Y probá:

```text
http://localhost:3001/api/final/health
```

**Me da 401**

Revisá que primero haya corrido el login y que el environment correcto esté seleccionado.

**Me fallan tests por datos cambiados**

Corré el request:

```text
13 - Reset Datos Locales
```

## 11. Qué podés mostrar en portfolio

Podés subir:

- La API local
- La collection de Postman
- El environment
- El reporte de Newman
- Un README explicando cobertura y comandos

Esto muestra que no solo sabés tirar requests, sino pensar escenarios, validar reglas de negocio y automatizar una suite de API testing.

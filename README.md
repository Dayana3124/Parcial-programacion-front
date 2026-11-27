# Tienda Glam · página (front-end)

Página hecha con **HTML, CSS y JavaScript** (sin librerías) que consume con `fetch` la API del repositorio
[Parcial-programacion](https://github.com/Dayana3124/Parcial-programacion).
Permite registrarse, iniciar y cerrar sesión, y hacer el CRUD completo de productos de maquillaje.

`localStorage` se usa **solo** para guardar el token (y el nombre y rol del usuario).
Los productos siempre vienen de la API.

## Cómo ejecutarla

1. Enciende primero la API ([Parcial-programacion](https://github.com/Dayana3124/Parcial-programacion), con `npm start`; su README explica cómo crear la base de datos). Debe quedar en `http://localhost:3000`.
2. Abre esta carpeta en VS Code y, con la extensión **Live Server**, haz clic derecho en `index.html` → **Open with Live Server**.
   Se abre en `http://127.0.0.1:5500`.

> Importante: no abras el HTML con doble clic (`file://`). Los archivos JS usan `import`/`export` (módulos)
> y el navegador solo los carga desde un servidor, como Live Server.

Si la API corre en otro puerto, cámbialo en `js/config.js`.

**Admin de prueba:** admin@maquillaje.com / admin123 (solo el admin ve el botón *Borrar*).

## Estructura

```
Parcial-programacion-front/
├── index.html            login y registro
├── app.html              el CRUD
├── css/
│   └── estilos.css
├── img/
│   ├── productos/        fotos de los 110 productos
│   └── sin-imagen.svg
└── js/
    ├── config.js         la URL de la API
    ├── sesion.js         guarda y borra el token
    ├── pages/            DOM y eventos
    │   ├── login.page.js
    │   ├── app.page.js
    │   └── formularios.js   (mostrar errores debajo de cada campo)
    └── services/         aquí van todos los fetch
        ├── api.js           (función común: URL, JSON y Authorization)
        ├── auth.service.js
        ├── productos.service.js
        └── categorias.service.js
```

## Qué usa de la API

| Acción en la página | Endpoint |
|---|---|
| Crear cuenta | `POST /auth/registro` |
| Iniciar sesión | `POST /auth/login` |
| Ver nombre y rol | `GET /auth/perfil` |
| Ver productos, buscar y filtrar | `GET /productos` |
| Abrir el formulario de editar | `GET /productos/:id` |
| Nuevo producto | `POST /productos` |
| Guardar cambios | `PUT /productos/:id` |
| Botones − / + del stock | `PATCH /productos/:id` |
| Borrar (solo admin) | `DELETE /productos/:id` |
| Filtro y lista de categorías | `GET /categorias` |

En cada petición protegida se envía `Authorization: Bearer <token>`.
Cuando la API responde 400, cada mensaje aparece debajo de su campo en el formulario.
Si el token vence (401), la página cierra la sesión y vuelve al login.

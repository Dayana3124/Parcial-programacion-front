# Tienda Glam · página (front-end)

Página hecha con **HTML, CSS y JavaScript** (sin librerías) que consume con `fetch` la API del repositorio
[Parcial-programacion](https://github.com/Dayana3124/Parcial-programacion).
Permite registrarse, iniciar y cerrar sesión, comprar productos de maquillaje y administrarlos (CRUD completo).

`localStorage` se usa **solo** para guardar el token. El nombre y el rol se piden a la API
(`GET /auth/perfil`), los productos siempre vienen de la API y el carrito vive en memoria.

## Cómo ejecutarla

1. Enciende primero la API ([Parcial-programacion](https://github.com/Dayana3124/Parcial-programacion), con `npm start`; su README explica cómo crear la base de datos). Debe quedar en `http://localhost:3000`.
2. Abre `index.html` con **doble clic** (o con Live Server si lo prefieres). Las dos formas funcionan.

Los archivos JS se cargan con `<script src="...">` en orden (config → sesión → services → páginas;
en `app.html` primero los de `js/pages/app/` y al final `app.page.js`, que arranca todo),
sin módulos, para que la página funcione también abierta directamente como archivo.

Si la API corre en otro puerto, cámbialo en `js/config.js`.

## Roles

| Rol | Qué ve en `app.html` |
|---|---|
| **Cliente** (cualquiera que se registre) | Catálogo con buscador y filtros, **selector de tono** en los productos que tienen tonos, botón **Agregar al carrito**, **Carrito** para comprar y **Mis compras** |
| **Administrador** | Botón **+ Nuevo producto**, en cada producto **Editar**, **Borrar** y **− / +** del stock, precios por mayor, y **Ventas** (todos los pedidos con el cliente) |

**Admin de prueba:** admin@maquillaje.com / admin123.

Aunque alguien intente saltarse la página, la API también revisa el rol: un cliente que intente
crear, editar o borrar recibe 403.

## Estructura

```
Parcial-programacion-front/
├── index.html            login y registro
├── app.html              la tienda: catálogo y carrito (cliente) o el CRUD (admin)
├── css/
│   └── estilos.css
├── img/
│   ├── productos/        fotos de los 139 productos
│   └── sin-imagen.svg
└── js/
    ├── config.js         la URL de la API
    ├── sesion.js         guarda y borra el token
    ├── pages/            DOM y eventos
    │   ├── login.page.js
    │   ├── app.page.js      (solo arranca app.html)
    │   ├── app/             (la tienda, un archivo por tarea)
    │   │   ├── estado.js       usuario, productos en pantalla y formato de precios
    │   │   ├── avisos.js       mensajes (toast) y errores 401 / 403
    │   │   ├── vista.js        barra de arriba y botones según el rol
    │   │   ├── categorias.js   filtro y chips de categorías
    │   │   ├── tarjeta.js      la tarjeta de cada producto (cliente / admin)
    │   │   ├── lista.js        listar, buscar y filtrar productos
    │   │   ├── formulario.js   crear y editar productos (admin)
    │   │   └── acciones.js     botones de cada tarjeta: carrito, editar, stock, borrar
    │   ├── carrito/         (carrito y compras, un archivo por tarea)
    │   │   ├── estado.js       qué hay en el carrito y agregar productos
    │   │   ├── ver.js          ver el carrito, cambiar cantidades y quitar
    │   │   ├── comprar.js      comprar (POST /pedidos)
    │   │   └── pedidos.js      mis compras / ventas (GET /pedidos)
    │   └── formularios.js   (mostrar errores debajo de cada campo)
    └── services/         aquí van todos los fetch
        ├── api.js           (función común: URL, JSON y Authorization)
        ├── auth.service.js
        ├── productos.service.js
        ├── categorias.service.js
        └── pedidos.service.js
```

## Qué usa de la API

| Acción en la página | Quién | Endpoint |
|---|---|---|
| Crear cuenta | todos | `POST /auth/registro` |
| Iniciar sesión | todos | `POST /auth/login` |
| Ver nombre y rol | todos | `GET /auth/perfil` |
| Ver productos, buscar y filtrar | todos | `GET /productos` |
| Filtro y lista de categorías | todos | `GET /categorias` |
| Comprar el carrito | cliente | `POST /pedidos` |
| Mis compras / Ventas | cliente / admin | `GET /pedidos` |
| Abrir el formulario de editar | admin | `GET /productos/:id` |
| Nuevo producto | admin | `POST /productos` |
| Guardar cambios | admin | `PUT /productos/:id` |
| Botones − / + del stock | admin | `PATCH /productos/:id` |
| Borrar | admin | `DELETE /productos/:id` |

En cada petición protegida se envía `Authorization: Bearer <token>`.
Cuando la API responde 400, cada mensaje aparece debajo de su campo (en el formulario
o debajo del producto en el carrito si falta el tono o no alcanza el stock).
Si el cliente da "Agregar al carrito" sin escoger tono, el error sale debajo del selector de tono.
Si el token vence (401), la página cierra la sesión y vuelve al login.

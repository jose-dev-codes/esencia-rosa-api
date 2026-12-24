# Esencia Rosa

## Descripción y objetivo

Esencia Rosa es una aplicación móvil para un salón de belleza.

Permite a los clientes:
- Registrarse e iniciar sesión de forma segura.
- Ver y actualizar su perfil.
- Cambiar su contraseña.
- Consultar servicios, especialistas y gestionar citas: crear, reagendar, cancelar, ver próximas e historial.
- Consultar la información del local.

Permite a los especialistas:
- Ver su perfil y sus horarios semanales.
- Consultar la información del local.

Permite a la administradora:
- Gestionar especialistas y clientes: registrar especialistas, buscar, ver detalles, actualizar, habilitar, inhabilitar y eliminar.
- Gestionar servicios y horarios de especialistas.
- Gestionar la información del local.

Permite a la aplicación:
- Proteger las rutas con autenticación JWT.
- Revocar sesiones cerradas para que el token no pueda reutilizarse.
- Validar los datos tanto en el frontend como en el backend.

## Tecnologías utilizadas

**Frontend — `client/`:**
- React Native + Expo
- TypeScript
- Expo Router
- AsyncStorage
- Tabler Icons y Expo Vector Icons
- Expo Linear Gradient y Masked View
- React Native Safe Area Context
- Fuente Poppins

**Backend — `server/`:**
- Node.js + Express
- PostgreSQL con `pg`, sin ORM
- JWT (jsonwebtoken)
- bcryptjs
- CORS y dotenv
- Middlewares propios de autenticación y validación

**Herramientas:**
- pnpm (no se usa npm)
- Postman para pruebas del backend
- Expo Go para pruebas del frontend
- Git + 【entity-GitHub¦canonical_name=GitHub】 para versionamiento

## Requisitos previos

- Node.js LTS instalado
- pnpm instalado
- PostgreSQL instalado y corriendo
- Expo Go instalado en el celular
- Git instalado

## Instalación de dependencias

Desde la raíz del proyecto:

### Backend

```bash
cd server
pnpm install
```

### Frontend

```bash
cd client
pnpm install
```

## Configuración de variables de entorno

### Backend — `server/.env`

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=tu_usuario
DB_PASSWORD=tu_contrasena
DB_NAME=esencia_rosa_db
JWT_SECRET=tu_clave_secreta
JWT_EXPIRES_IN=7d
```

### Frontend — `client/config/api.ts`

Verificar que `API_URL` apunte a la IP del PC donde corre el backend:

```ts
const API_URL = 'http://192.168.1.95:3000/api';
```

Si corres el backend en el mismo PC con Postman, puedes usar:

```ts
const API_URL = 'http://localhost:3000/api';
```

## Pasos para ejecutar el backend y el frontend

### 1. Ejecutar el backend

```bash
cd server
pnpm dev
```

El servidor queda corriendo en `http://localhost:3000`.

### 2. Ejecutar el frontend

```bash
cd client
pnpm start
```

Escanea el código QR con Expo Go.

## Instrucciones para probar las funcionalidades

### Pruebas del backend con Postman

Base: `http://localhost:3000/api`

**Autenticación:**
- `POST /usuarios` — registro
- `POST /auth/login` — inicio de sesión, devuelve token JWT
- `GET /usuarios/perfil` — con header `Authorization: Bearer <token>`
- `PUT /usuarios/:id` — actualizar datos personales, protegido
- `PATCH /usuarios/:id/contrasena` — cambiar contraseña, protegido
- `POST /auth/logout` — cierre de sesión, revoca el token

**Reglas que deben bloquearse:**
- Registro con correo duplicado → `400`
- Perfil sin token → `401`
- Actualizar con teléfono corto → `400`
- Cambiar contraseña débil → `400`
- Perfil con token revocado → `403`

**Citas:**
- `POST /citas` — crear cita
- `PUT /citas/:id` — reagendar cita
- `DELETE /citas/:id` o `PATCH /citas/:id/cancelar` — cancelar cita
- `GET /citas/horas-disponibles?id_especialista=...&id_servicio=...&fecha=...` — horas libres
- `GET /citas/dias-disponibles?id_especialista=...&id_servicio=...&anio=...&mes=...` — días con horas libres
- `GET /citas` — mis citas

**Reglas de citas que deben bloquearse:**
- Crear válida → `201` y crea la fila
- Crear ocupada → `400` con `El especialista ya tiene una cita en esa fecha y hora.`
- Crear con especialista inactivo → `400` con `El especialista no está activo.`
- Crear con servicio inactivo → `400` con `El servicio no está activo.`
- Crear con fecha pasada → `400` con `No se puede crear una cita con una fecha u hora pasada.`
- Crear con especialista que no ofrece el servicio → `400` con `El especialista no ofrece este servicio.`
- Crear con especialista que no trabaja ese día → `400` con `El especialista no trabaja ese día.`
- Crear con hora fuera del horario → `400` con `La hora está fuera del horario del especialista.`
- Editar válida → `200` con `Cita actualizada correctamente.`
- Editar a fecha/hora ocupada por otra → `400` con `ya tiene una cita`
- Editar a la misma fecha/hora de ella misma → `200`, no la bloquea, se excluye con el `id`
- Editar a fecha pasada → `400` con `No se puede actualizar una cita a una fecha u hora pasada.`
- Editar con especialista inactivo / que no ofrece el servicio / que no trabaja ese día / hora fuera del horario → `400` con el mensaje de cada regla
- Editar cita cancelada → `400` con `No se puede editar una cita cancelada.`
- Editar cita completada → `400` con `No se puede editar una cita completada.`
- Cancelar pendiente → `200` con `Cita cancelada correctamente.` y queda en `cancelada`
- Cancelar ya cancelada → `400` con `No se puede cancelar una cita cancelada.`
- Cancelar completada → `400` con `No se puede cancelar una cita completada.`
- Horas/días con servicio inactivo → `400` con `El servicio no está activo.`
- Servicio no encontrado → `404` con `Servicio no encontrado.`
- Especialista no encontrado → `404` con `Especialista no encontrado.`
- Cita no encontrada → `404` con `Cita no encontrada.`

**Refactor en `citaServicio.js`:**
- `validarServicio(id_servicio)` — revisa que exista y esté activo, la usan `crear`, `editar`, `horas` y `días`, sin repetir el bloquecito.
- `validarCita(id, accion)` — hace el `buscarCitaPorId`, revisa `noEncontrada` y que no esté cancelada ni completada, con el mensaje `No se puede ${accion} una cita...`, la usan `editar` y `cancelar`.
- `validarEspecialista` — revisa que exista, que sea especialista/admin y que esté activo.
- Controller `crear` y `actualizar` ya leen los 2 `404`, de servicio y de especialista.

**Servicios:**
- `POST /servicios` — crear servicio
- `GET /servicios` — listar servicios, cliente / especialista solo `activo`, admin todos
- `PUT /servicios/:id` — actualizar servicio
- `PATCH /servicios/:id/habilitar` — habilitar servicio
- `PATCH /servicios/:id/inhabilitar` — inhabilitar servicio
- `DELETE /servicios/:id` — eliminar servicio
- `GET /servicios/:id/especialistas` — especialistas que ofrecen un servicio
- `GET /servicios/especialistas/:id/servicios` — servicios que ofrece un especialista

**Reglas de servicios que deben bloquearse:**
- Crear válido → `201` y crea el servicio en `activo`
- Crear con nombre duplicado → `400` con `Ya existe un servicio con este nombre.`
- Crear con nombre corto → `400` con `El nombre debe tener mínimo tres carateres.`
- Crear con descripción corta → `400` con `La descripción debe tener al menos 5 caracteres.`
- Crear con costo en 0 → `400` con `El costo debe ser mayor a cero.`
- Crear con costo > 99999999.99 → `400` con `El costo no puede ser mayor a 99999999.99.`
- Crear con duración en 0 → `400` con `La duración debe ser mayor a cero.`
- Crear con duración decimal → `400` con `La duración debe ser un número entero.`
- Actualizar válido → `200` con el servicio actualizado
- Actualizar con nombre duplicado → `400` con `Ya existe un servicio con este nombre.`
- Actualizar con id no entero → `400` con `El identificador del servicio debe ser un número entero.`
- Inhabilitar válido → `200` y queda en `inactivo`
- Inhabilitar ya inhabilitado → `400` con `El servicio ya está inactivo.`
- Habilitar válido → `200` y queda en `activo`
- Habilitar ya habilitado → `400` con `El servicio ya está activo.`
- Eliminar con citas → `400` con `No se puede eliminar el servicio porque tiene citas asociadas.`
- Eliminar sin citas → `200` y elimina el servicio
- Listar como admin → `200` con todos, `activo` e `inactivo`
- Listar como cliente → `200` solo con `activo`

**Usuarios — administración:**
- `GET /usuarios?rol=especialista&estado=activo` — listar por rol y estado, solo admin
- `GET /usuarios/conteo-activos` — conteo de activos por rol, solo admin
- `POST /usuarios` con token de admin y `rol: especialista` — registrar especialista
- `PATCH /usuarios/:id/habilitar` — habilitar usuario, solo admin
- `PATCH /usuarios/:id/inhabilitar` — inhabilitar usuario, solo admin
- `DELETE /usuarios/:id` — eliminar usuario, propietario o admin

**Horarios:**
- `GET /horarios?idEspecialista=...` — horarios de un especialista, con sesión
- `POST /horarios` — crear o actualizar el horario de un día (`id_especialista`, `dia_semana`, `hora_inicio`, `hora_fin`), solo admin
- `DELETE /horarios?idEspecialista=...&diaSemana=...` — eliminar el horario de un día, solo admin

**Info local:**
- `GET /info-local` — información del local y conteos de activos, con sesión
- `POST /info-local` — crear o actualizar dirección, teléfono y horas de semana y fin de semana, solo admin

### Pruebas del frontend con Expo Go

1. **Registro:** registrar usuario nuevo → debe salir `ModalExito` y llevar a iniciar sesión.
2. **Iniciar sesión:** entrar con correo y contraseña correctos → debe entrar a `/inicio`.
3. **Perfil:** debe mostrar datos reales, header `Mi perfil`.
4. **Actualizar usuario:** cambiar teléfono → debe actualizarse y verse en perfil.
5. **Cambiar contraseña:** poner nueva + confirmar igual → debe salir `ModalExito` y volver a perfil.
6. **Cerrar sesión:** debe volver a login. La contraseña vieja ya no entra, la nueva sí.
7. **Citas — Crear:** entrar a `crear-cita`, elegir servicio activo, especialista activo que sí hace ese servicio, fecha futura con días disponibles, hora libre → debe salir `ModalExito` y salir en `Próximas`.
8. **Citas — Reagendar:** en `Próximas`, dar `Reagendar`, cambiar fecha/hora a otra libre → debe salir `ModalExito` y cambiar en la lista.
9. **Citas — Cancelar:** en `Próximas`, dar `Cancelar` → debe salir `ModalEliminarCita` con `Cancelar cita`, `¿Estás seguro...?`, `Si confirmas, no podrás reagendarla.` y botones `No` y `Sí, cancelar` en una sola línea. Dar `No` no cancela. Dar `Sí, cancelar` → debe salir `ModalExito` con `Cita cancelada con exito.` y pasar a `Historial` en cancelada.
10. **Citas — Pestañas y estado:** `Próximas` solo muestra `pendiente`, `Historial` solo `cancelada` y `completada`. Botones `Reagendar` y `Cancelar` solo salen en `pendiente`. Iconos de estado: `pendiente` reloj con `?` rosado `#D922AC`, `cancelada` círculo con `X` rojo `#D63031`, `completada` círculo con check verde oscuro `#00875A`.
11. **Citas — Vacíos y scroll:** si no hay citas, debe salir `¡No tienes citas agendadas!` o `¡Historial vacío!` sin caerse. La barra de scroll solo se ve cuando las citas superan el alto de la pantalla y se mueve suave.
12. **Citas — Modales:** `ModalEliminarCita` y `ModalExito` van al final del árbol en `PantallaCitas`, después del botón flotante, para que el `MaskedView` no interfiera y el `fade` sí se note al abrir y al cerrar.
13. **Servicios — Crear:** entrar a `crear-servicio`, llenar nombre, descripción, costo y duración válidos → debe salir `ModalExito` y salir en la lista.
14. **Servicios — Actualizar:** en `Detalles del servicio`, dar `Editar`, cambiar datos → debe salir `ModalExito` y cambiar en la lista.
15. **Servicios — Habilitar / Inhabilitar:** en `Detalles del servicio`, dar `Inhabilitar` / `Habilitar` → debe salir `ModalModificar` con la acción, confirmar → debe salir `ModalExito` y cambiar el `estado` y el color a gris `#A8A8A8` si queda `inactivo`.
16. **Servicios — Eliminar:** en `Detalles del servicio`, dar `Eliminar` → debe salir `ModalModificar` con `Si tiene citas asociadas no se podrá eliminar.` Confirmar sin citas → debe salir `ModalExito` con `Servicio eliminado correctamente.` Confirmar con citas → debe salir `ModalMensaje` con triángulo `alert-outline` y `No se puede eliminar el servicio porque tiene citas asociadas.`
17. **Servicios — Pestañas y texto:** `Todos` muestra todos, `Activos` solo `activo`, `Inactivos` solo `inactivo`. El nombre del servicio va en su propia cajita `contenedorTexto` con `flex: 1` y `minWidth: 0`, y el texto con `flexWrap: 'wrap'` y `width: '100%'` para que no se salga del modal y crezca para abajo.
18. **Servicios — Modales reutilizables:** `ModalEstados` se reutilizó como `ModalMensaje`, con `titulo`, `mensaje` y triángulo, para errores como el de eliminar con citas, en vez del `Alert` nativo.
19. **Panel admin:** entrar como admin → debe ver tarjetas de especialistas, clientes, servicios, horarios e info local, con conteos de activos.
20. **Usuarios:** entrar a especialistas o clientes → pestañas Activos / Inactivos, búsqueda sin importar acentos, iconos por rol y estado vacío sin resultados.
21. **Administrar usuario:** tocar un usuario → modal con sus datos y especialidades si es especialista. Habilitar, inhabilitar y eliminar piden confirmación, y al dar `No` vuelve el modal con la info intacta.
22. **Registrar especialista:** desde especialistas, botón flotante → registro con rol fijo Especialista en campo informativo, sin selector de rol.
23. **Horarios:** como admin, elegir especialista y día → crear, actualizar y eliminar horario. Como especialista, `Mis horarios` muestra los suyos.
24. **Info local:** cualquier rol la consulta. Como admin, gestionar dirección, teléfono y horas de semana y fin de semana.
25. **Perfil admin:** sin barra de navegación, con botón de retroceso. Actualizar datos vuelve con `back`, sin montar otra instancia del perfil.

## Metodología de versionamiento

- Rama principal: `main` — siempre estable.
- Ramas de módulo: `modulo/autenticacion`, `modulo/servicios`, `modulo/citas`, `modulo/admin`.
- Ramas de funcionalidad: `funcionalidad/nombre`.
- Commits en español, descriptivos, por funcionalidad completa con lógica y diseño juntos.
- Pruebas antes de integrar.
- Merge local, sin Pull Requests como habitual.
- No se usa rama `desarrollo` permanente.

## Estado actual

- **Hito 1:** estructura del proyecto y módulo de gestión de usuarios.
- **Hito 2:** implementación del módulo de autenticación e integración con usuarios.
    - Registro, inicio de sesión, perfil, actualizar usuario, cambiar contraseña.
    - Protección de rutas con JWT.
    - Revocación de tokens con `tokens_revocados`.
    - Validaciones en frontend y backend.
    - Pruebas de regresión en Postman y Expo Go aprobadas.
- **Hito 3:** implementación del módulo de citas.
    - Crear, reagendar, cancelar, listar próximas e historial, horas y días disponibles.
    - Validaciones en backend: servicio y especialista activos, especialista ofrece el servicio, trabaja ese día, hora dentro del horario, fecha no pasada, no ocupada, no editar ni cancelar cita cancelada o completada.
    - Refactor: `validarServicio` y `validarCita` sin repetir código, `404` de servicio y especialista leídos en controller.
    - Frontend: crear, reagendar y cancelar con modales, pestañas, iconos de estado, botones solo en pendiente, vacíos y scroll.
    - Pruebas de regresión en Postman y Expo Go aprobadas.
- **Hito 4:** implementación del módulo de servicios.
    - Crear, actualizar, habilitar, inhabilitar, eliminar, listar y especialistas por servicio.
    - Validaciones en backend: nombre 3-50 único, descripción 5-500, costo > 0 y <= 99999999.99, duración entero > 0, id entero, no eliminar con citas, no habilitar ya habilitado ni inhabilitar ya inhabilitado.
    - Frontend: crear, actualizar, administrar con `ModalModificar` y `ModalExito`, `ModalMensaje` reutilizado de `ModalEstados`, pestañas Todos / Activos / Inactivos.
    - Pruebas de regresión en Postman y Expo Go aprobadas.
- **Hito 5:** implementación del módulo de administración, en curso.
    - Panel admin con conteos de usuarios activos por rol.
    - Gestión de especialistas y clientes: listar por rol y estado, buscar sin importar acentos, registrar especialistas con rol fijo, actualizar, habilitar, inhabilitar y eliminar con confirmación.
    - Horarios de especialistas por día: crear o actualizar y eliminar como admin, consultar como especialista.
    - Info local: consulta para todos los roles y gestión de dirección, teléfono y horas como admin.
    - Perfil de admin sin barra de navegación y con botón de retroceso.
    - Refactor: `peticion-servicio` para peticiones públicas y autenticadas, validación de teléfono compartida en frontend y backend.
    - Pruebas de regresión en Expo Go aprobadas.
    - Pendiente: registrar y administrar las especialidades del especialista.


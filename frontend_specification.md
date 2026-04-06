# 🧠 ESPECIFICACIÓN FRONTEND – SISTEMA GESTIÓN MÉDICA "BUEN SAMARITANO"

## Regla de oro (no negociable)
> **Sin sesión activa, no se ve nada.**  
> El login es la única pantalla pública.  
> Cada petición a la API debe incluir el token JWT en el header `Authorization: Bearer <token>`.  
> El frontend debe validar el rol en cada ruta y en cada acción.

## 1. ESTRUCTURA DE CARPETAS (ORDEN ATÓMICO)
```text
src/
├── core/
│   ├── auth/           # login, logout, token, interceptor
│   ├── guards/         # protección de rutas por rol
│   └── services/       # servicios base (api.service, notification.service)
├── shared/
│   ├── components/     # botones, modales, alertas, tabs, loaders
│   ├── validators/     # validaciones reutilizables
│   └── utils/          # formateadores, exportadores
├── modules/
│   ├── dashboard/      # dashboards por rol (6 variantes)
│   ├── pacientes/      # registro, búsqueda, historial
│   ├── agenda/         # calendario, citas, estados
│   ├── triaje/         # solo enfermería, solo POST
│   ├── consulta/       # formato SOAP, imágenes, recetas, derivación
│   ├── farmacia/       # recetas pendientes, inventario, descuento
│   ├── facturacion/    # cuenta de visita, recibos
│   ├── reportes/       # gráficos, exportaciones
│   └── config/         # usuarios, roles, especialidades, tarifas
├── layouts/
│   ├── auth-layout/    # solo login
│   └── main-layout/    # sidebar + header + logout + inactividad
└── assets/
    ├── images/
    └── styles/         # tailwind + overrides
```

## 2. AUTENTICACIÓN Y SEGURIDAD
- Login contra `api/Auth/login` consumiendo el JWT y almacenándolo seguramente.
- Cierre global por inactividad de 15 minutos (RNF-003).
- Interceptor HTTP inyectando `Authorization: Bearer <token>` y manejando 401s.

## 3. PANTALLAS (ROADMAP)
1. Login
2. Dashboard (Base Recepcionista + Simulación Wpp)
3. Registro de Paciente
4. Búsqueda de Pacientes
5. Agenda / Citas
6. Triaje
7. Consulta Médica (SOAP + Imágenes)
8. Farmacia
9. Facturación
10. Reportes y Dashboard Administrativo
11. Configuración de parámetros globales.

## 4. REGLAS CRÍTICAS
1. Acceso nulo sin JWT.
2. Inmutabilidad de Consultas.
3. Triaje = POST únicamente.
4. Validaciones de WhatsApp manuales.
5. Visibilidad estricta de pacientes por Doctor.
6. Stock descontado al entregar receta.
7. Sesión inactiva = logout (15min).

## 5. REQUISITOS MODERNOS TÉCNICOS
- Uso de componentes Atómicos antes de pantallas globales.
- Tailwind CSS (mobile first, grid, flex).
- Exportaciones Nativas a Excel y PDF en vistas de datos.

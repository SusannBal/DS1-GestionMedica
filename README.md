# 🏥 Gestión Médica – Buen Samaritano

Sistema de gestión clínica integral para la Clínica Buen Samaritano. Desarrollado con **.NET 10 (API)** y **React + Vite (Frontend)**.

---

## 📋 Requisitos Previos

| Herramienta | Versión mínima |
|---|---|
| .NET SDK | 10.0 |
| Node.js | 18+ |
| npm | 9+ |
| PostgreSQL | 14+ |

---

## 🚀 Instalación y Puesta en Marcha

### 1. Base de Datos

Asegúrate de tener PostgreSQL corriendo en `localhost:5433` con la base de datos `Desarrollo2`.

```sql
-- Si la base no existe:
CREATE DATABASE "Desarrollo2";
```

### 2. Backend (.NET API)

```powershell
# Desde la raíz del proyecto:
cd GestionMedica.Api

# Aplicar migraciones pendientes
dotnet ef database update --project ../GestionMedica.Infrastructure/GestionMedica.Infrastructure.csproj

# Iniciar el servidor
dotnet run
```

La API quedará disponible en: `http://localhost:5192` y `https://localhost:7019`

Swagger UI: `https://localhost:7019/swagger`

### 3. Frontend (React + Vite)

```powershell
# Desde la raíz del proyecto:
cd frontend
npm install
npm run dev
```

El frontend quedará disponible en: `http://localhost:5173`

---

## 🏗️ Arquitectura

```
GestionMedica/
├── GestionMedica.Api/          # Controladores REST, Program.cs
├── GestionMedica.Aplication/  # Servicios, DTOs, AutoMapper
├── GestionMedica.Domain/       # Entidades, Interfaces (contratos)
├── GestionMedica.Infrastructure/ # Repositorios, DbContext, Migraciones
└── frontend/                   # React + Vite + Tailwind CSS
    └── src/
        ├── components/         # UI components reutilizables
        ├── contexts/           # React Context (Auth, Toast)
        ├── hooks/              # Custom hooks
        ├── pages/              # Páginas por módulo y rol
        └── services/           # Clientes de API (axios)
```

---

## 👥 Roles del Sistema

| Rol | Acceso | Dashboard |
|---|---|---|
| **Director** | Total | Métricas financieras, stock crítico, gráficos |
| **Encargado** | Total + Finanzas | Vista de Director |
| **Médico** | Mis pacientes, SOAP, Recetas | Agenda del día |
| **Enfermera** | Triaje, signos vitales | Panel de triaje |
| **Recepcionista** | Admisión, agenda, cobros | Panel de recepción |
| **Secretaria** | Agenda, reportes | Panel de secretaria |

---

## 🔐 Autenticación

- JWT Bearer tokens almacenados en `localStorage`
- Expiración configurable en `appsettings.json`
- Auto-logout en 401 con evento `CustomEvent('auth:logout')`

---

## 📡 Endpoints Principales

### Pacientes
```
GET    /api/Paciente               # Listar todos
GET    /api/Paciente/{id}          # Obtener por ID
GET    /api/Paciente/medico/{id}   # Por médico (aislamiento de datos)
POST   /api/Paciente               # Crear nuevo paciente
PUT    /api/Paciente/{id}          # Actualizar
DELETE /api/Paciente/{id}          # Eliminar
```

### Consultas / SOAP
```
GET    /api/Consulta               # Listar (con filtros: fecha, estado, medicoId)
POST   /api/Consulta               # Crear consulta (bloqueo automático tras guardar)
PUT    /api/Consulta/{id}          # Solo actualiza FeDeErratas si registro bloqueado
```

### Facturación
```
GET    /api/Factura                # Listar facturas (filtros: fecha, estado)
GET    /api/Factura/resumen/{year} # Resumen mensual para gráficos
POST   /api/Factura                # Crear factura/cobro
PUT    /api/Factura/{id}/descuento # Aplicar descuento (solo Director)
```

### Farmacia
```
GET    /api/Medicamento            # Inventario + alertas de stock mínimo
POST   /api/Medicamento            # Agregar medicamento
PUT    /api/Medicamento/{id}/stock # Actualizar stock
```

---

## 🩺 Reglas de Negocio Clínicas

1. **Registro SOAP bloqueado**: Tras guardar una atención médica, el registro se bloquea (`IsLocked = true`). Solo se puede añadir una **Fe de Erratas**.
2. **Aislamiento de datos del médico**: Un médico solo puede ver los pacientes que tienen una consulta programada con él (`GET /api/Paciente/medico/{medicoId}`).
3. **14 campos de registro** obligatorios: CI, nombre, apellido, fecha nac., lugar nac., género, ocupación, estado civil, nivel educativo, religión, dirección, teléfono, grupo sanguíneo, contacto de emergencia.
4. **Habilitación de descuentos**: Solo usuarios con `AccesoFinanzas = true` (Director) pueden aplicar descuentos en facturación.
5. **WhatsApp**: Simulación visual. Los eventos se registran en `Notificacion` pero no se envían mensajes reales.

---

## ⚙️ Configuración

**`GestionMedica.Api/appsettings.json`**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5433;Database=Desarrollo2;Username=postgres;Password=Susann777"
  },
  "JwtSettings": {
    "SecretKey": "...",
    "Issuer": "GestionMedica",
    "Audience": "GestionMedicaUsers",
    "ExpirationMinutes": 480
  }
}
```

---

## 📊 Datos de Prueba

Para cargar datos de prueba iniciales:

```powershell
# Desde la raíz del proyecto:
python seed_data.py
```

O desde la API (si está corriendo):
```
POST /api/Paciente/seed
POST /api/PersonalMedico/seed
```

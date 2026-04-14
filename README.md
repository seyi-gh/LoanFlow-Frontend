<div align="center">

# LoanFlow Frontend

Frontend de LoanFlow, una plataforma de solicitudes de credito con autenticacion, paneles por rol y flujo completo de evaluacion de prestamos.

<p>
  <a href="https://loanflowfront.vercel.app/"><img src="https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel" alt="Live Demo"></a>
  <img src="https://img.shields.io/badge/Status-Online-16a34a?style=for-the-badge" alt="Status Online">
  <img src="https://img.shields.io/badge/Portfolio%20Project-Production%20Ready-2563eb?style=for-the-badge" alt="Portfolio Project">
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.2.3-000000?style=flat-square&logo=nextdotjs" alt="Next.js 16.2.3">
  <img src="https://img.shields.io/badge/React-19.2.4-149eca?style=flat-square&logo=react" alt="React 19.2.4">
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.x">
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4.x-38bdf8?style=flat-square&logo=tailwindcss&logoColor=0b1120" alt="Tailwind CSS 4.x">
  <img src="https://img.shields.io/badge/Axios-1.15.0-5a29e4?style=flat-square" alt="Axios 1.15.0">
  <img src="https://img.shields.io/badge/ESLint-9.x-4b32c3?style=flat-square&logo=eslint" alt="ESLint 9.x">
</p>

</div>

## Demo

- App en produccion: https://loanflowfront.vercel.app/

## Tabla de contenido

1. [Vision del proyecto](#vision-del-proyecto)
2. [Como funciona la plataforma](#como-funciona-la-plataforma)
3. [Flujos por rol](#flujos-por-rol)
4. [Stack y versiones](#stack-y-versiones)
5. [Arquitectura frontend](#arquitectura-frontend)
6. [Rutas de la aplicacion](#rutas-de-la-aplicacion)
7. [Integracion con backend](#integracion-con-backend)
8. [Ejecucion local](#ejecucion-local)
9. [Scripts disponibles](#scripts-disponibles)
10. [Estructura del proyecto](#estructura-del-proyecto)
11. [Decisiones tecnicas](#decisiones-tecnicas)
12. [Enfoque para portafolio](#enfoque-para-portafolio)

## Vision del proyecto

LoanFlow Frontend fue construido para demostrar una implementacion real de negocio en una interfaz moderna:

- Autenticacion y persistencia de sesion.
- Control de acceso por roles.
- Paneles especializados para cada tipo de usuario.
- Integracion robusta con API REST.
- UX orientada a claridad operativa (estados, feedback y recuperacion ante latencia).

## Como funciona la plataforma

El recorrido principal en la app es:

1. El usuario se registra o inicia sesion.
2. El sistema guarda token y rol.
3. La ruta raiz detecta sesion y redirige automaticamente al dashboard correcto.
4. Cada rol opera su flujo especifico (solicitudes, revision o administracion).
5. Si el token expira o es invalido, la app limpia sesion y devuelve al login.

La experiencia esta pensada para ser directa, sin friccion y con feedback rapido en cada accion.

## Flujos por rol

### Solicitante (APPLICANT)

- Crea solicitudes de prestamo.
- Ingresa monto, ingreso mensual, meses de empleo y proposito.
- Consulta su historial de solicitudes.
- Visualiza estado y score de riesgo por registro.

Estados visibles:

- PENDING
- AUTO_APPROVED
- AUTO_REJECTED
- APPROVED
- REJECTED

### Analista (ANALYST)

- Revisa solicitudes pendientes.
- Agrega notas de evaluacion.
- Aprueba o rechaza solicitudes.
- Gestiona archivos adjuntos por solicitud:
  - Subida (PDF, PNG, JPG)
  - Listado
  - Descarga

### Administrador (ADMIN)

- Visualiza metricas globales:
  - Total de solicitudes
  - Pendientes
  - Aprobadas
  - Rechazadas
  - Monto promedio
- Gestiona usuarios y cambio de roles.

## Stack y versiones

| Tecnologia | Version | Uso principal |
| --- | --- | --- |
| Next.js | 16.2.3 | Framework principal (App Router) |
| React | 19.2.4 | UI declarativa y componentes |
| TypeScript | 5.x | Tipado estatico |
| Tailwind CSS | 4.x | Estilos utilitarios |
| Axios | 1.15.0 | Cliente HTTP y consumo de API |
| ESLint | 9.x | Calidad y consistencia de codigo |

Librerias complementarias del proyecto:

- react-hook-form
- zod
- lucide-react

## Arquitectura frontend

### Capa de presentacion

- Rutas y paginas en App Router.
- Navbar compartido para contexto y logout.
- Componente global de aviso por latencia del backend.

### Capa de sesion

- Token y rol almacenados en localStorage.
- Utilidades para guardar, leer y limpiar sesion.
- Redireccion automatica al login cuando aplica.

### Capa de red

- Cliente Axios centralizado con:
  - Base URL por entorno
  - Timeout de 10s
  - Inyeccion de Authorization Bearer
  - Interceptor 401 para manejo uniforme de expiracion

### Seguridad en produccion

Cabeceras de seguridad configuradas en Next:

- Content-Security-Policy
- Strict-Transport-Security
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy

Tambien existe validacion para evitar API URL insegura en produccion (HTTP no local).

## Rutas de la aplicacion

| Ruta | Descripcion |
| --- | --- |
| / | Entrada inteligente por sesion y rol |
| /login | Inicio de sesion |
| /register | Registro de solicitante |
| /dashboard/applicant | Dashboard de solicitante |
| /dashboard/analyst | Dashboard de analista |
| /dashboard/admin | Dashboard de administrador |

## Integracion con backend

Endpoints utilizados por el frontend:

### Auth

- POST /api/auth/login
- POST /api/auth/register

### Applicant

- GET /api/applications/my
- POST /api/applications

### Analyst

- GET /api/applications/pending
- POST /api/applications/:id/review
- GET /api/applications/:id/attachments
- POST /api/applications/:id/attachments
- GET /api/attachments/:id/download

### Admin

- GET /api/admin/users
- PATCH /api/admin/users/:id/role
- GET /api/admin/stats

## Ejecucion local

### Requisitos

- Node.js 20+
- npm 10+

### 1) Instalar dependencias

```bash
npm install
```

### 2) Configurar entorno

Crear el archivo .env.local con:

```env
NEXT_PUBLIC_API_URL=https://tu-backend.com
```

### 3) Ejecutar en desarrollo

```bash
npm run dev
```

Abrir: http://localhost:3000

## Scripts disponibles

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Estructura del proyecto

```text
app/
  dashboard/
    admin/page.tsx
    analyst/page.tsx
    applicant/page.tsx
  layout/
    Navbar.tsx
  login/page.tsx
  register/page.tsx
  layout.tsx
  page.tsx
components/
  ui/
    BackendWakeDisclaimer.tsx
lib/
  api.ts
  auth.ts
```

## Decisiones tecnicas

- Redireccion inicial por sesion y rol para acelerar el acceso funcional.
- Segmentacion clara de UI por perfil operativo.
- Manejo centralizado de errores de autenticacion con interceptor.
- Aviso UX temporal para latencia de backend en cold start.
- Seguridad reforzada con cabeceras HTTP en produccion.

## Enfoque para portafolio

Este proyecto esta pensado para mostrar competencias reales en:

- Arquitectura frontend moderna con Next.js.
- Integracion API en entornos reales.
- Control de acceso por roles.
- Diseno de experiencia orientado a producto.
- Buenas practicas de seguridad y mantenibilidad.

## Autor

Desarrollado por Seyi como proyecto de portafolio.

# 🎓 Sistema de Planes de Mejoramiento Académico
**Corporación Universitaria Latinoamericana — Grupo 10**
> Santiago Suspes, Jonathan Silvera, Sebastián Castillo · 2026

---

## 🚀 Configuración rápida

### 1. Clonar e instalar dependencias
```bash
npm install
```

### 2. Configurar Supabase
Copia el archivo de variables de entorno:
```bash
cp .env.example .env
```

Edita `.env` y pega tus credenciales de Supabase:
```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Encuentra estas credenciales en: **Supabase Dashboard → Project Settings → API**

### 3. Ejecutar en desarrollo
```bash
npm run dev
```

### 4. Build para producción
```bash
npm run build
```

---

## 📁 Estructura del proyecto

```
src/
├── context/
│   └── AuthContext.jsx     # Autenticación y manejo de sesión
├── components/
│   ├── Layout.jsx          # Wrapper con sidebar
│   └── Sidebar.jsx         # Navegación lateral por roles
├── pages/
│   ├── Login.jsx           # Página de inicio de sesión
│   ├── Dashboard.jsx       # Panel principal con estadísticas
│   ├── Plans.jsx           # CRUD de planes de mejoramiento
│   ├── Users.jsx           # Gestión de usuarios
│   ├── Programs.jsx        # Programas académicos y materias
│   └── Followups.jsx       # Historial de seguimientos
├── lib/
│   └── supabase.js         # Cliente de Supabase
└── App.jsx                 # Router principal
```

---

## 🗄️ Estructura de la base de datos (Supabase)

El sistema usa las siguientes tablas en el orden de dependencias:

1. `roles` — Roles del sistema
2. `academic_periods` — Períodos académicos
3. `plan_statuses` — Estados de los planes
4. `academic_programs` — Programas académicos
5. `users` — Usuarios del sistema
6. `subjects` — Materias enlazadas a programas
7. `enrollments` — Matrículas de estudiantes
8. `improvement_plans` — Planes de mejoramiento
9. `plan_activities` — Actividades de cada plan
10. `plan_followups` — Seguimientos de progreso

---

## 👥 Roles y permisos

| Rol | Acceso |
|---|---|
| **Administrador** | Todo el sistema |
| **Docente** | Planes y seguimientos |
| **Coordinador** | Programas, planes y usuarios |
| **Estudiante** | Solo sus planes |
| **Invitado** | Solo lectura |

---

## 🌐 Despliegue en Replit

1. Crea un nuevo Repl con Node.js
2. Sube todos los archivos
3. En **Secrets** agrega:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Ejecuta `npm install && npm run dev`

---

## 🌐 Despliegue en Vercel (recomendado)

1. Sube el proyecto a GitHub
2. Importa el repositorio en [vercel.com](https://vercel.com)
3. Agrega las variables de entorno en el panel de Vercel
4. Deploy automático ✅

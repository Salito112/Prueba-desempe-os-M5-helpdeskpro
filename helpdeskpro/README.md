# HelpDeskPro - Sistema de Tickets de Soporte

## 📋 Descripción

HelpDeskPro es una aplicación web completa de gestión de tickets de soporte construida con Next.js, React, TypeScript y MongoDB. Permite a clientes crear tickets y a agentes gestionarlos eficientemente con notificaciones automáticas por correo y detección de tickets sin respuesta.

## 🚀 Tecnologías

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Backend**: Next.js API Routes
- **Base de datos**: MongoDB + Mongoose
- **Autenticación**: Context API + JWT
- **Correos**: Nodemailer
- **Cron Jobs**: node-cron
- **Estilos**: Tailwind CSS

## 📁 Estructura del Proyecto

```
helpdeskpro/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   ├── (protected)/
│   │   │   ├── client/
│   │   │   │   └── dashboard/
│   │   │   │       └── page.tsx
│   │   │   └── agent/
│   │   │       └── dashboard/
│   │   │           └── page.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── login/
│   │   │   │       └── route.ts
│   │   │   ├── tickets/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   └── comments/
│   │   │       └── route.ts
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   └── Card.tsx
│   │   ├── tickets/
│   │   │   ├── TicketForm.tsx
│   │   │   ├── TicketList.tsx
│   │   │   └── TicketDetail.tsx
│   │   └── comments/
│   │       └── CommentSection.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── models/
│   │   ├── User.ts
│   │   ├── Ticket.ts
│   │   └── Comment.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── ticketService.ts
│   │   ├── commentService.ts
│   │   └── emailService.ts
│   ├── lib/
│   │   ├── mongodb.ts
│   │   └── auth.ts
│   ├── types/
│   │   └── index.ts
│   └── middleware.ts
├── scripts/
│   └── cronJob.ts
├── .env.example
├── .env.local
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

## 🔧 Instalación Rápida

### Instalación Automática

```bash
# Clonar repositorio
git clone <repository-url>
cd helpdeskpro

# Instalar y configurar
npm install
cp .env.example .env.local

# Crear usuarios de prueba
npm run create-users

# Iniciar aplicación
npm run dev

# En otra terminal (opcional)
npm run cron
```

### Instalación Manual Detallada

Ver la [Guía de Instalación Completa](INSTALACION.md) para instrucciones paso a paso.

### Requisitos Previos

- Node.js 18+ y npm 9+
- MongoDB 6+ (local o Atlas)
- Cuenta de Gmail (para envío de correos)

## 👥 Usuarios de Prueba

Para testing, crear usuarios manualmente en MongoDB:

**Cliente:**
```json
{
  "name": "Cliente Demo",
  "email": "cliente@demo.com",
  "password": "$2a$10$encrypted_password",
  "role": "client"
}
```

**Agente:**
```json
{
  "name": "Agente Demo",
  "email": "agente@demo.com",
  "password": "$2a$10$encrypted_password",
  "role": "agent"
}
```

Password para ambos: `demo123`

## 📱 Funcionalidades

### Para Clientes
- ✅ Crear tickets de soporte
- ✅ Ver sus propios tickets
- ✅ Agregar comentarios a sus tickets
- ✅ Recibir notificaciones por correo

### Para Agentes
- ✅ Ver todos los tickets
- ✅ Filtrar por estado y prioridad
- ✅ Asignar tickets
- ✅ Actualizar estado y prioridad
- ✅ Agregar comentarios
- ✅ Cerrar tickets
- ✅ Recibir alertas de tickets sin respuesta

### Sistema
- ✅ Autenticación con JWT
- ✅ Rutas protegidas por rol
- ✅ Envío automático de correos
- ✅ Cron job cada 30 minutos
- ✅ API REST completa
- ✅ Manejo de errores robusto

## 🔐 Seguridad

- Passwords encriptados con bcrypt
- JWT para sesiones
- Validación de roles en cada endpoint
- Sanitización de inputs
- Middleware de protección de rutas

## 📊 API Endpoints

### Autenticación
- `POST /api/auth/login` - Login de usuario

### Tickets
- `GET /api/tickets` - Listar tickets (filtrado por rol)
- `POST /api/tickets` - Crear ticket
- `GET /api/tickets/[id]` - Obtener ticket específico
- `PUT /api/tickets/[id]` - Actualizar ticket completo
- `PATCH /api/tickets/[id]` - Actualizar campos específicos
- `DELETE /api/tickets/[id]` - Eliminar ticket

### Comentarios
- `GET /api/comments?ticketId=xxx` - Listar comentarios de un ticket
- `POST /api/comments` - Crear comentario

## 🎨 Componentes UI

### Button
Variantes: `primary`, `secondary`, `danger`, `success`
Tamaños: `sm`, `md`, `lg`

### Badge
Para mostrar estados y prioridades con colores distintivos

### Card
Tarjeta reutilizable para mostrar resúmenes de tickets

## 🔄 Cron Job

El cron job se ejecuta cada 30 minutos y:
1. Busca tickets en estado "open" o "in_progress"
2. Verifica si tienen comentarios recientes (últimas 24 horas)
3. Envía alerta por correo a los agentes si no hay respuesta

## 📧 Notificaciones por Correo

Se envían correos automáticos en:
- ✉️ Creación de ticket (al cliente y agentes)
- ✉️ Nuevo comentario de agente (al cliente)
- ✉️ Cierre de ticket (al cliente)
- ✉️ Tickets sin respuesta (a agentes)

## 🧪 Testing

```bash
# Ejecutar tests (cuando estén configurados)
npm test
```

## 🚀 Producción

### Build

```bash
npm run build
```

### Start

```bash
npm start
```

## 📝 Scripts Disponibles

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "cron": "ts-node scripts/cronJob.ts"
}
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/NuevaFuncionalidad`)
3. Commit cambios (`git commit -m 'Add: nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/NuevaFuncionalidad`)
5. Abre un Pull Request

## 📄 Licencia

MIT License

## 👨‍💻 Desarrollador

**Salome Gonzalez Gomez**
- Email: salogonzalez1211@gmail.com
- GitHub: Salito112

---

**HelpDeskPro** - Sistema profesional de gestión de tickets de soporte © 2025
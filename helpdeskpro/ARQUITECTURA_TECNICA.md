# Arquitectura Técnica de HelpDeskPro

## Índice
1. [Visión General](#visión-general)
2. [Stack Tecnológico](#stack-tecnológico)
3. [Arquitectura del Sistema](#arquitectura-del-sistema)
4. [Modelos de Datos](#modelos-de-datos)
5. [Flujo de Autenticación](#flujo-de-autenticación)
6. [API Endpoints](#api-endpoints)
7. [Componentes UI](#componentes-ui)
8. [Sistema de Notificaciones](#sistema-de-notificaciones)
9. [Cron Job](#cron-job)
10. [Seguridad](#seguridad)

---

## Visión General

HelpDeskPro es una aplicación full-stack construida con Next.js 14+ utilizando el App Router. La arquitectura sigue principios de Clean Architecture y está diseñada para ser escalable, mantenible y segura.

### Características Principales
- ✅ Autenticación basada en JWT
- ✅ Roles de usuario (Cliente/Agente)
- ✅ CRUD completo de tickets
- ✅ Sistema de comentarios en tiempo real
- ✅ Notificaciones por correo electrónico
- ✅ Monitoreo automático de tickets (Cron Job)
- ✅ UI responsive con Tailwind CSS
- ✅ TypeScript para type safety

---

## Stack Tecnológico

### Frontend
- **Next.js 14.2+**: Framework React con App Router
- **React 18.3+**: Biblioteca de UI
- **TypeScript 5.4+**: Tipado estático
- **Tailwind CSS 3.4+**: Framework de estilos
- **Axios 1.6+**: Cliente HTTP

### Backend
- **Next.js API Routes**: Endpoints RESTful
- **MongoDB 8.3+**: Base de datos NoSQL
- **Mongoose 8.3+**: ODM para MongoDB
- **bcryptjs 2.4+**: Hash de contraseñas
- **jsonwebtoken 9.0+**: Autenticación JWT

### Servicios Adicionales
- **Nodemailer 6.9+**: Envío de correos
- **node-cron 3.0+**: Tareas programadas

---

## Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Pages (Next.js App Router)              │   │
│  │  • /login                                            │   │
│  │  • /client/dashboard                                 │   │
│  │  • /agent/dashboard                                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Components Layer                         │   │
│  │  • UI Components (Button, Badge, Card)               │   │
│  │  • Ticket Components (Form, List, Detail)            │   │
│  │  • Comment Components                                │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Context API (State Management)          │   │
│  │  • AuthContext (User, Token, Login, Logout)          │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Services Layer (Axios)                  │   │
│  │  • ticketService.ts                                  │   │
│  │  • commentService.ts                                 │   │
│  └─────────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTP/HTTPS
┌───────────────────────┴─────────────────────────────────────┐
│                        BACKEND                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              API Routes (Next.js)                    │   │
│  │  • /api/auth/login                                   │   │
│  │  • /api/tickets                                      │   │
│  │  • /api/tickets/[id]                                 │   │
│  │  • /api/comments                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Middleware & Auth                       │   │
│  │  • JWT Verification                                  │   │
│  │  • Role-based Access Control                         │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Models (Mongoose)                       │   │
│  │  • User                                              │   │
│  │  • Ticket                                            │   │
│  │  • Comment                                           │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Services                                │   │
│  │  • emailService.ts (Nodemailer)                      │   │
│  └─────────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────────┘
                        │
┌───────────────────────┴─────────────────────────────────────┐
│                    DATABASE (MongoDB)                       │
│  • Users Collection                                         │
│  • Tickets Collection                                       │
│  • Comments Collection                                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    CRON JOB (Separado)                      │
│  • Verifica tickets sin respuesta cada 30 minutos           │
│  • Envía alertas a agentes                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## Modelos de Datos

### User Model
```typescript
{
  _id: ObjectId,
  name: string,          // min: 2, max: 100
  email: string,         // unique, validated
  password: string,      // hashed with bcrypt
  role: "client" | "agent",
  createdAt: Date,
  updatedAt: Date
}
```

**Índices:**
- `email: 1` (único)

### Ticket Model
```typescript
{
  _id: ObjectId,
  title: string,         // min: 5, max: 200
  description: string,   // min: 10, max: 2000
  createdBy: ObjectId,   // ref: User
  assignedTo: ObjectId,  // ref: User, opcional
  status: "open" | "in_progress" | "resolved" | "closed",
  priority: "low" | "medium" | "high",
  createdAt: Date,
  updatedAt: Date
}
```

**Índices:**
- `createdBy: 1`
- `assignedTo: 1`
- `status: 1`
- `priority: 1`
- `createdAt: -1`

### Comment Model
```typescript
{
  _id: ObjectId,
  ticketId: ObjectId,    // ref: Ticket
  author: ObjectId,      // ref: User
  message: string,       // min: 1, max: 1000
  createdAt: Date
}
```

**Índices:**
- `ticketId: 1`
- `createdAt: -1`

---

## Flujo de Autenticación

### 1. Login
```
Usuario → POST /api/auth/login
         ↓
    Verificar email
         ↓
    Verificar password (bcrypt)
         ↓
    Generar JWT (7 días)
         ↓
    Retornar { user, token }
         ↓
    Guardar en localStorage + Context
         ↓
    Redirección según rol
```

### 2. Protección de Rutas
```
Request → Middleware
          ↓
     Verificar token en headers
          ↓
     Decodificar JWT
          ↓
     Validar rol del usuario
          ↓
     Permitir/Denegar acceso
```

### 3. Autorización por Endpoint
- **Clientes**: Solo pueden ver/comentar sus propios tickets
- **Agentes**: Pueden ver/editar todos los tickets
- **Validación**: En cada endpoint de API

---

## API Endpoints

### Authentication
**POST** `/api/auth/login`
- Body: `{ email, password }`
- Response: `{ success, data: { user, token } }`

### Tickets
**GET** `/api/tickets`
- Headers: `Authorization: Bearer <token>`
- Query: `?status=open&priority=high`
- Response: `{ success, data: Ticket[] }`

**POST** `/api/tickets`
- Headers: `Authorization: Bearer <token>`
- Body: `{ title, description, priority }`
- Response: `{ success, data: Ticket }`

**GET** `/api/tickets/[id]`
- Headers: `Authorization: Bearer <token>`
- Response: `{ success, data: Ticket }`

**PATCH** `/api/tickets/[id]`
- Headers: `Authorization: Bearer <token>`
- Body: `{ status?, priority?, assignedTo? }`
- Response: `{ success, data: Ticket }`

**DELETE** `/api/tickets/[id]`
- Headers: `Authorization: Bearer <token>`
- Response: `{ success, message }`

### Comments
**GET** `/api/comments?ticketId=xxx`
- Headers: `Authorization: Bearer <token>`
- Response: `{ success, data: Comment[] }`

**POST** `/api/comments`
- Headers: `Authorization: Bearer <token>`
- Body: `{ ticketId, message }`
- Response: `{ success, data: Comment }`

---

## Componentes UI

### Componentes Básicos (src/components/ui/)

#### Button
```typescript
Props:
  - variant: "primary" | "secondary" | "danger" | "success"
  - size: "sm" | "md" | "lg"
  - children: ReactNode
  - ...HTMLButtonProps
```

#### Badge
```typescript
Props:
  - type: "status" | "priority"
  - value: TicketStatus | TicketPriority
```

#### Card
```typescript
Props:
  - ticket: ITicket
  - onView: (id: string) => void
  - showActions?: boolean
```

### Componentes de Tickets (src/components/tickets/)

#### TicketForm
- Formulario controlado con validación
- Envío asíncrono
- Manejo de errores

#### TicketList
- Grid responsive
- Renderizado de Cards
- Mensaje de lista vacía

#### TicketDetail
- Vista completa del ticket
- Edición para agentes
- Actualización en tiempo real

### Componentes de Comentarios (src/components/comments/)

#### CommentSection
- Carga de comentarios al montar
- Formulario de nuevo comentario
- Lista ordenada cronológicamente

---

## Sistema de Notificaciones

### Triggers de Email

1. **Ticket Creado**
   - Destinatario: Cliente
   - Contenido: Detalles del ticket, ID, prioridad

2. **Comentario de Agente**
   - Destinatario: Cliente (dueño del ticket)
   - Contenido: Mensaje del agente, enlace al ticket

3. **Ticket Cerrado**
   - Destinatario: Cliente
   - Contenido: Confirmación de cierre

4. **Tickets Sin Respuesta (Cron Job)**
   - Destinatarios: Todos los agentes
   - Contenido: Lista de tickets sin respuesta en 24h

### Configuración de Nodemailer
```typescript
{
  host: EMAIL_HOST,
  port: EMAIL_PORT,
  secure: false,
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS
  }
}
```

---

## Cron Job

### Configuración
- **Frecuencia**: Cada 30 minutos (`*/30 * * * *`)
- **Función**: `checkUnrespondedTickets()`

### Lógica del Cron Job
```
1. Conectar a MongoDB
2. Buscar tickets abiertos/en progreso > 24h
3. Para cada ticket:
   a. Verificar si tiene comentarios recientes
   b. Si NO tiene comentarios → Agregar a lista
4. Obtener emails de todos los agentes
5. Enviar email de alerta con lista de tickets
6. Registrar en logs
```

### Ejecución
```bash
npm run cron
```

---

## Seguridad

### Autenticación
- **Hashing**: bcrypt con salt rounds = 10
- **JWT**: Firma con secreto, expiración 7 días
- **Storage**: Token en localStorage (cliente)

### Autorización
- **Middleware**: Verificación de token en cada request
- **Role-Based Access**:
  - Clientes: Solo sus tickets
  - Agentes: Todos los tickets

### Validación
- **Mongoose Schemas**: Validación de datos en modelo
- **API Routes**: Validación adicional de inputs
- **Frontend**: Validación en formularios

### Protección de Rutas
- **Next.js Middleware**: Redirecciones automáticas
- **Context API**: Estado de autenticación global

### Variables de Entorno
- **Nunca** commitear `.env.local`
- **Siempre** usar variables de entorno para:
  - Credenciales de DB
  - Secretos JWT
  - Credenciales de email

---

## Mejores Prácticas Implementadas

1. **TypeScript**: Type safety en todo el código
2. **Error Handling**: Try-catch en todas las operaciones async
3. **Loading States**: UX mejorada con indicadores de carga
4. **Optimistic Updates**: Actualización inmediata de UI
5. **Responsive Design**: Mobile-first con Tailwind
6. **Component Reusability**: Componentes reutilizables y configurables
7. **Clean Code**: Separación de responsabilidades
8. **API Design**: RESTful, consistente, documentado
9. **Database Indexing**: Optimización de queries
10. **Logging**: Console logs para debugging y monitoreo

---

## Diagrama de Flujo de Datos

```
┌──────────┐         ┌──────────┐         ┌──────────┐
│  Client  │────────>│   API    │────────>│   DB     │
│  (React) │<────────│  Routes  │<────────│ (Mongo)  │
└──────────┘         └──────────┘         └──────────┘
     │                     │                     
     │                     │                     
     └──────────┬──────────┘                     
                │                                
         ┌──────┴──────┐                        
         │   Context   │                        
         │     API     │                        
         └─────────────┘                        
```

---

## Conclusión

HelpDeskPro es una aplicación robusta y escalable que implementa las mejores prácticas de desarrollo moderno. La arquitectura está diseñada para facilitar el mantenimiento, las pruebas y futuras expansiones del sistema.
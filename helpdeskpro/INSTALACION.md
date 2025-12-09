# Guía de Instalación - HelpDeskPro

Esta guía te llevará paso a paso para configurar y ejecutar HelpDeskPro en tu máquina local.

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js**: versión 18.x o superior
- **npm**: versión 9.x o superior
- **MongoDB**: versión 6.x o superior (local o Atlas)
- **Git**: para clonar el repositorio

### Verificar instalaciones

```bash
node --version   # debe mostrar v18.x o superior
npm --version    # debe mostrar 9.x o superior
mongo --version  # debe mostrar MongoDB 6.x o superior
```

## Paso 1: Clonar el Repositorio

```bash
git clone <repository-url>
cd helpdeskpro
```

## Paso 2: Instalar Dependencias

```bash
npm install
```

Este comando instalará todas las dependencias necesarias listadas en `package.json`:
- Next.js, React, TypeScript
- MongoDB, Mongoose
- Axios, bcryptjs, jsonwebtoken
- Nodemailer, node-cron
- Tailwind CSS

## Paso 3: Configurar MongoDB

### Opción A: MongoDB Local

1. Instalar MongoDB Community Edition:
   - **Windows**: Descargar de [mongodb.com](https://www.mongodb.com/try/download/community)
   - **macOS**: `brew install mongodb-community`
   - **Linux**: Seguir [instrucciones oficiales](https://docs.mongodb.com/manual/administration/install-on-linux/)

2. Iniciar el servicio:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   brew services start mongodb-community
   # o
   sudo systemctl start mongod
   ```

3. Verificar que MongoDB está corriendo:
   ```bash
   mongosh
   # Deberías ver el prompt de MongoDB
   ```

### Opción B: MongoDB Atlas (Cloud)

1. Crear cuenta gratuita en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crear un nuevo cluster (free tier)
3. Configurar acceso de red:
   - Agregar IP Address: `0.0.0.0/0` (permitir desde cualquier lugar)
4. Crear usuario de base de datos
5. Obtener la cadena de conexión (Connect → Connect your application)
6. Reemplazar `<password>` con tu contraseña

## Paso 4: Configurar Variables de Entorno

1. Copiar el archivo de ejemplo:
   ```bash
   cp .env.example .env.local
   ```

2. Editar `.env.local` con tus credenciales:

   ```env
   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/helpdeskpro
   # O para MongoDB Atlas:
   # MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/helpdeskpro
   
   # JWT (cambiar en producción)
   JWT_SECRET=tu_secreto_super_seguro_cambiar_en_produccion_123456789
   
   # Email (Gmail ejemplo)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=tu-email@gmail.com
   EMAIL_PASS=tu-app-password-aqui
   EMAIL_FROM=HelpDeskPro <noreply@helpdeskpro.com>
   
   # App
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NODE_ENV=development
   ```

### Configuración de Gmail para Emails

Para usar Gmail como servidor SMTP:

1. Habilitar autenticación de dos factores en tu cuenta de Google
2. Generar una "Contraseña de aplicación":
   - Ve a [myaccount.google.com/security](https://myaccount.google.com/security)
   - Selecciona "App passwords" o "Contraseñas de aplicaciones"
   - Genera una nueva contraseña para "Mail"
   - Usa esta contraseña en `EMAIL_PASS`

## Paso 5: Crear Usuarios de Prueba

Ejecutar el script para crear usuarios demo:

```bash
npm run create-users
```

Este script creará:
- **Cliente Demo**: `cliente@demo.com` / `demo123`
- **Agente Demo**: `agente@demo.com` / `demo123`

## Paso 6: Iniciar la Aplicación

### Terminal 1: Servidor de Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:3000`

### Terminal 2: Cron Job (Opcional)

En una terminal separada:

```bash
npm run cron
```

El cron job verificará tickets sin respuesta cada 30 minutos.

## Paso 7: Verificar la Instalación

1. Abrir navegador en `http://localhost:3000`
2. Serás redirigido a `/login`
3. Iniciar sesión con las credenciales de prueba

### Login como Cliente
- Email: `cliente@demo.com`
- Password: `demo123`
- Deberías ver el dashboard del cliente

### Login como Agente
- Email: `agente@demo.com`
- Password: `demo123`
- Deberías ver el dashboard del agente con todos los tickets

## Solución de Problemas Comunes

### Error: Cannot connect to MongoDB

**Causa**: MongoDB no está ejecutándose o la URI es incorrecta.

**Solución**:
```bash
# Verificar si MongoDB está corriendo
mongosh

# Si no está corriendo, iniciarlo:
# macOS/Linux
brew services start mongodb-community

# Windows
net start MongoDB
```

### Error: JWT_SECRET is not defined

**Causa**: Variables de entorno no configuradas.

**Solución**:
- Verificar que existe `.env.local`
- Verificar que todas las variables están definidas
- Reiniciar el servidor de desarrollo

### Error al enviar emails

**Causa**: Credenciales de email incorrectas o no configuradas.

**Solución**:
- Verificar `EMAIL_USER` y `EMAIL_PASS`
- Asegurarse de usar "App Password" de Gmail, no la contraseña normal
- Verificar que la autenticación de dos factores está habilitada

### Puerto 3000 ya en uso

**Solución**:
```bash
# Encontrar proceso usando el puerto 3000
lsof -ti:3000

# Matar el proceso
kill -9 $(lsof -ti:3000)

# O usar otro puerto
PORT=3001 npm run dev
```

## Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor de desarrollo

# Producción
npm run build        # Construye la aplicación para producción
npm start            # Inicia servidor de producción

# Utilidades
npm run lint         # Ejecuta linter
npm run cron         # Inicia cron job
npm run create-users # Crea usuarios de prueba
```

## Estructura de Archivos Clave

```
helpdeskpro/
├── .env.local              # Variables de entorno (NO COMMITEAR)
├── .env.example            # Ejemplo de variables de entorno
├── package.json            # Dependencias y scripts
├── next.config.js          # Configuración de Next.js
├── tailwind.config.ts      # Configuración de Tailwind
├── tsconfig.json           # Configuración de TypeScript
└── src/
    ├── app/                # Páginas y layouts (App Router)
    ├── components/         # Componentes reutilizables
    ├── contexts/           # Context API (Auth)
    ├── lib/                # Utilidades (MongoDB, Auth)
    ├── models/             # Modelos de Mongoose
    ├── services/           # Servicios (API, Email)
    └── types/              # Tipos de TypeScript
```

## Próximos Pasos

Una vez instalado y funcionando:

1. **Explorar la aplicación**:
   - Crear tickets como cliente
   - Gestionar tickets como agente
   - Agregar comentarios
   - Cambiar estados y prioridades

2. **Revisar la documentación**:
   - `README.md`: Información general
   - `ARQUITECTURA_TECNICA.md`: Detalles de arquitectura

3. **Personalizar**:
   - Modificar estilos en Tailwind
   - Agregar nuevas funcionalidades
   - Configurar correos con tu dominio

## Despliegue en Producción

Para desplegar en producción:

1. **Build de producción**:
   ```bash
   npm run build
   ```

2. **Variables de entorno**:
   - Configurar en tu plataforma de hosting
   - Cambiar `JWT_SECRET` a un valor seguro
   - Usar MongoDB Atlas para la base de datos
   - Configurar SMTP profesional

3. **Plataformas recomendadas**:
   - **Vercel**: Ideal para Next.js
   - **Railway**: Full-stack con MongoDB
   - **Render**: Alternativa gratuita
   - **DigitalOcean**: Control completo

## Soporte

Si encuentras problemas:

1. Revisar esta guía completamente
2. Verificar logs en la consola
3. Revisar la sección de Solución de Problemas
4. Consultar la documentación técnica

---

¡Felicitaciones! HelpDeskPro está listo para usar. 🎉
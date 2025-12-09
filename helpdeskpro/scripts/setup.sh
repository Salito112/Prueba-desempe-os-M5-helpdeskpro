#!/bin/bash

echo "🚀 Configurando HelpDeskPro..."
echo ""

echo "📦 Instalando dependencias..."
npm install

echo ""
echo "📝 Creando archivo .env.local..."
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "✅ Archivo .env.local creado. Por favor configura las variables de entorno."
else
  echo "⚠️  .env.local ya existe, no se sobrescribirá."
fi

echo ""
echo "✅ Configuración completada"
echo ""
echo "📋 Próximos pasos:"
echo "1. Configura las variables de entorno en .env.local"
echo "2. Asegúrate de tener MongoDB en ejecución"
echo "3. Ejecuta 'npm run dev' para iniciar el servidor de desarrollo"
echo "4. Ejecuta 'npm run cron' en otra terminal para el cron job"
echo ""
echo "🔐 Para crear usuarios de prueba, ejecuta:"
echo "   node scripts/createUsers.js"
echo ""
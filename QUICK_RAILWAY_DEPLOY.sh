#!/bin/bash

echo "🚀 Быстрый деплой на Railway"
echo ""

# Проверка наличия Railway CLI
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI не установлен. Устанавливаю..."
    npm i -g @railway/cli
fi

# Вход в Railway (если не авторизован)
echo "🔐 Проверка авторизации..."
railway whoami &> /dev/null || railway login

# Создание проекта (если не существует)
echo "📦 Создание/подключение проекта..."
if [ ! -f .railway/project.json ]; then
    railway init
fi

# Деплой
echo "🚀 Запуск деплоя..."
railway up

echo ""
echo "✅ Деплой завершен!"
echo ""
echo "📋 Ваш URL будет доступен в Railway Dashboard"
echo "🔗 Откройте: https://railway.app"
echo ""


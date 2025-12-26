#!/bin/bash

echo "🚀 Быстрый деплой на Fly.io"
echo ""

# Проверка наличия flyctl
if ! command -v fly &> /dev/null; then
    echo "❌ flyctl не установлен. Устанавливаю..."
    curl -L https://fly.io/install.sh | sh
    export PATH="$HOME/.fly/bin:$PATH"
fi

# Вход в Fly.io (если не авторизован)
echo "🔐 Проверка авторизации..."
fly auth whoami &> /dev/null || fly auth login

# Создание приложения (если не существует)
echo "📦 Проверка приложения..."
fly apps list | grep -q "alpha-bank-check" || fly apps create alpha-bank-check

# Деплой
echo "🚀 Запуск деплоя..."
fly deploy

# Получение URL
echo ""
echo "✅ Деплой завершен!"
echo ""
echo "📋 Ваш URL:"
fly status | grep "Hostname" || echo "https://alpha-bank-check.fly.dev"
echo ""
echo "🔗 Главная страница: https://alpha-bank-check.fly.dev"
echo "🔗 Админ-панель: https://alpha-bank-check.fly.dev/admin"
echo ""


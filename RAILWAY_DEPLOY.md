# Деплой на Railway

## Быстрый старт

### Вариант 1: Через Railway CLI (рекомендуется)

1. Установите Railway CLI:
```bash
npm i -g @railway/cli
```

2. Войдите в Railway:
```bash
railway login
```

3. Создайте новый проект:
```bash
railway init
```

4. Задеплойте:
```bash
railway up
```

Или используйте скрипт:
```bash
./QUICK_RAILWAY_DEPLOY.sh
```

### Вариант 2: Через веб-интерфейс

1. Зайдите на https://railway.app
2. Нажмите "New Project"
3. Выберите "Deploy from GitHub repo" (если код на GitHub)
   или "Empty Project" (если деплоите через CLI)
4. Если через GitHub - подключите репозиторий
5. Railway автоматически определит Node.js проект и задеплоит

### Вариант 3: Через GitHub (автоматический деплой)

1. Создайте репозиторий на GitHub
2. Запушьте код:
```bash
git remote add origin ваш-репозиторий-url
git push -u origin main
```

3. В Railway выберите "Deploy from GitHub repo"
4. Выберите ваш репозиторий
5. Railway автоматически задеплоит при каждом push

## Переменные окружения

Railway автоматически устанавливает PORT. Никаких дополнительных переменных не требуется.

## После деплоя

Railway предоставит URL вида: `https://ваш-проект.up.railway.app`

Доступные маршруты:
- `/paymentdetails` - главная страница с квитанцией
- `/admin` - админ-панель
- `/квитанция_платежа_ао_альфабанк` - алиас
- `/чек` - алиас
- `/receipt` - алиас

## Настройка кастомного домена

1. В Railway Dashboard откройте ваш проект
2. Перейдите в Settings → Domains
3. Добавьте ваш домен
4. Настройте DNS записи согласно инструкциям Railway


# Инструкция по деплою на Fly.io

## Быстрый деплой

1. Установите flyctl (если еще не установлен):
```bash
curl -L https://fly.io/install.sh | sh
```

2. Войдите в Fly.io:
```bash
fly auth login
```

3. Создайте приложение (если еще не создано):
```bash
fly apps create alpha-bank-check
```

4. Задеплойте:
```bash
fly deploy
```

5. После деплоя получите URL:
```bash
fly status
```

## Короткие URL

После деплоя доступны следующие URL:

- **Основной:** `https://alpha-bank-check.fly.dev`
- **Алиас 1:** `https://alpha-bank-check.fly.dev/квитанция_платежа_ао_альфабанк`
- **Алиас 2:** `https://alpha-bank-check.fly.dev/чек`
- **Алиас 3:** `https://alpha-bank-check.fly.dev/receipt`
- **Админка:** `https://alpha-bank-check.fly.dev/admin`

Все алиасы автоматически перенаправляют на главную страницу с чеком.

## Настройка кастомного домена (опционально)

Если хотите использовать свой домен:

```bash
fly certs add ваш-домен.com
```

Затем настройте DNS записи согласно инструкциям Fly.io.

## Проверка работы

После деплоя откройте:
- Главная страница: `https://ваш-домен.fly.dev`
- Админ-панель: `https://ваш-домен.fly.dev/admin`

## Важные замечания

- Данные хранятся в файловой системе контейнера (временное хранилище)
- Для постоянного хранения данных используйте Fly Volumes:
```bash
fly volumes create data --size 1
fly volumes create uploads --size 1
```

- Для продакшена рекомендуется настроить персистентное хранилище или использовать базу данных


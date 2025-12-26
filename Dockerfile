FROM node:18-alpine

WORKDIR /app

# Копируем package.json
COPY package.json ./

# Устанавливаем зависимости
RUN npm install --only=production

# Копируем остальные файлы (включая public с логотипом)
COPY . .

# Создаем необходимые директории
RUN mkdir -p data uploads

# Открываем порт
EXPOSE 8080

# Запускаем приложение
CMD ["node", "server.js"]


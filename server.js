const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { networkInterfaces } = require('os');
const https = require('https');
const http = require('http');

const app = express();

// Определяем директории для данных
const dataDir = process.env.DATA_DIR || 'data';
const uploadsDir = process.env.UPLOADS_DIR || 'uploads';

const upload = multer({ dest: uploadsDir + '/' });

// Создаем папки для данных (если не существуют)
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

app.use(express.json());
app.use(express.static('public'));

// Получение IP адреса клиента
function getClientIP(req) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0] || 
             req.headers['x-real-ip'] || 
             req.connection.remoteAddress || 
             req.socket.remoteAddress ||
             (req.connection.socket ? req.connection.socket.remoteAddress : null);
  
  // Очищаем IPv6 префикс если есть
  return ip ? ip.replace(/^::ffff:/, '') : null;
}

// Получение информации о провайдере по IP (асинхронно, не блокирует ответ)
function getIPInfo(ip) {
  return new Promise((resolve) => {
    if (!ip || ip === '::1' || ip.startsWith('127.') || ip.startsWith('192.168.') || ip.startsWith('10.')) {
      resolve({ isLocal: true });
      return;
    }
    
    // Используем бесплатный API ip-api.com (без ключа, лимит 45 запросов/минуту)
    const url = `http://ip-api.com/json/${ip}?fields=status,message,country,regionName,city,isp,org,as,query`;
    
    http.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          if (jsonData.status === 'success') {
            resolve({
              country: jsonData.country,
              region: jsonData.regionName,
              city: jsonData.city,
              isp: jsonData.isp,
              org: jsonData.org,
              as: jsonData.as
            });
          } else {
            resolve(null);
          }
        } catch (error) {
          console.error('Ошибка парсинга ответа IP API:', error);
          resolve(null);
        }
      });
    }).on('error', (error) => {
      console.error('Ошибка получения информации об IP:', error);
      resolve(null);
    });
  });
}

// Эндпоинт для сохранения данных
app.post('/api/track', async (req, res) => {
  const clientIP = getClientIP(req);
  const timestamp = new Date().toISOString();
  
  const data = {
    timestamp,
    ip: clientIP,
    ...req.body
  };
  
  // Получаем информацию о провайдере асинхронно (не блокируем ответ)
  getIPInfo(clientIP).then(ipInfo => {
    if (ipInfo) {
      data.ipInfo = ipInfo;
      // Обновляем файл с информацией о провайдере
      const existingFiles = fs.existsSync(dataDir) ? fs.readdirSync(dataDir).filter(f => f.endsWith('.json') && f.includes(clientIP.replace(/:/g, '-'))) : [];
      if (existingFiles.length > 0) {
        const latestFile = existingFiles.sort().reverse()[0];
        const filePath = path.join(dataDir, latestFile);
        try {
          const existingData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          existingData.ipInfo = ipInfo;
          fs.writeFileSync(filePath, JSON.stringify(existingData, null, 2));
        } catch (e) {
          console.error('Ошибка обновления файла с IP info:', e);
        }
      }
    }
  }).catch(() => {});
  
  const filename = `${dataDir}/track_${Date.now()}_${clientIP.replace(/:/g, '-')}.json`;
  fs.writeFileSync(filename, JSON.stringify(data, null, 2));
  
  console.log('Данные получены:', filename);
  res.json({ success: true });
});

// Эндпоинт для загрузки фото
app.post('/api/upload-photo', upload.single('photo'), (req, res) => {
  const clientIP = getClientIP(req);
  const timestamp = req.body.timestamp || new Date().toISOString();
  
  const data = {
    timestamp,
    ip: clientIP,
    photo: req.file ? req.file.filename : null,
    originalName: req.file ? req.file.originalname : null
  };
  
  // Добавляем данные устройства, геолокации и сети если есть
  if (req.body.device) {
    try {
      data.device = JSON.parse(req.body.device);
    } catch (e) {}
  }
  
  if (req.body.geolocation) {
    try {
      data.geolocation = JSON.parse(req.body.geolocation);
    } catch (e) {}
  }
  
  if (req.body.network) {
    try {
      data.network = JSON.parse(req.body.network);
    } catch (e) {}
  }
  
    const filename = `${dataDir}/photo_${Date.now()}_${clientIP.replace(/:/g, '-')}.json`;
    fs.writeFileSync(filename, JSON.stringify(data, null, 2));
  
  console.log('Фото получено:', filename);
  res.json({ success: true });
});

// API для получения данных
app.get('/api/admin', (req, res) => {
  try {
    if (!fs.existsSync(dataDir)) {
      return res.json([]);
    }
    
    const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'));
    const data = files.map(file => {
      try {
        const content = fs.readFileSync(path.join(dataDir, file), 'utf8');
        const parsed = JSON.parse(content);
        // Добавляем имя файла для фото
        if (parsed.photo) {
          parsed.photo = parsed.photo;
        }
        return parsed;
      } catch (error) {
        console.error(`Ошибка чтения файла ${file}:`, error);
        return null;
      }
    }).filter(item => item !== null);
    
    // Сортируем по времени (новые первые)
    data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    res.json(data);
  } catch (error) {
    console.error('Ошибка получения данных:', error);
    res.status(500).json({ error: 'Ошибка получения данных' });
  }
});

// Маршрут для квитанции о платеже
app.get('/paymentdetails', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Короткие URL-алиасы для чека
app.get('/квитанция_платежа_ао_альфабанк', (req, res) => {
  res.redirect('/paymentdetails');
});

app.get('/чек', (req, res) => {
  res.redirect('/paymentdetails');
});

app.get('/receipt', (req, res) => {
  res.redirect('/paymentdetails');
});

// Страница админки
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Статические файлы для загрузок
app.use('/uploads', express.static(uploadsDir));

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`Сервер запущен на http://${HOST}:${PORT}`);
  console.log(`Откройте http://${HOST}:${PORT} для просмотра чека`);
  console.log(`Откройте http://${HOST}:${PORT}/admin для просмотра собранных данных`);
});


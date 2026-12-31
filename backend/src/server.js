import http from 'http';
import { Server } from 'socket.io';
import 'dotenv/config';
import app from './app.js';
import sequelize from './config/database.js';
import initSockets from './sockets/index.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // 1. Kiểm tra kết nối tới PostgreSQL V59 (KHÔNG dùng sequelize.sync())
    await sequelize.authenticate();
    console.log('✅ Kết nối PostgreSQL (BAV Connect V59) thành công.');

    // 2. Tạo HTTP Server và gắn Socket.IO
    const httpServer = http.createServer(app);
    const io = new Server(httpServer, {
      cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:3000',
        methods: ['GET', 'POST', 'PATCH', 'DELETE'],
        credentials: true,
      },
    });

    // Lưu instance io vào app để các controller/service có thể emit thông báo realtime
    app.set('io', io);
    initSockets(io);

    // 3. Lắng nghe kết nối
    httpServer.listen(PORT, () => {
      console.log(`🚀 BAV Connect Backend đang chạy tại http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Không thể khởi động server:', error);
    process.exit(1);
  }
}

startServer();

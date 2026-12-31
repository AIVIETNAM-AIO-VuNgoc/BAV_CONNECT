import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import passport from 'passport';
import 'dotenv/config';

import routes from './routes/index.js';
import errorHandler from './middlewares/errorHandler.js';
import ApiError from './utils/apiError.js';

const app = express();

// 1. Bảo mật HTTP headers & Log request
app.use(helmet());
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 2. Cấu hình CORS (hỗ trợ cả localhost lẫn domain .com thật)
const allowedOrigins = [
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Cho phép request không có origin (như Postman, curl, mobile app) hoặc nằm trong danh sách
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new ApiError(403, 'CORS: Origin không được phép truy cập'));
    },
    credentials: true,
  })
);

// 3. Parse JSON & URL-encoded body
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 4. Khởi tạo Passport (cho Google OAuth)
app.use(passport.initialize());

// 5. Health Check Endpoint (dùng cho UptimeRobot ping giữ server thức trên Render)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'BAV Connect API is running',
    timestamp: new Date().toISOString(),
  });
});

// 6. Gắn toàn bộ API Routes chính
app.use('/api', routes);

// 7. Bắt lỗi 404 nếu gọi sai đường dẫn API
app.use((req, res, next) => {
  next(new ApiError(404, `Không tìm thấy đường dẫn: ${req.originalUrl}`));
});

// 8. Middleware xử lý lỗi tập trung toàn hệ thống
app.use(errorHandler);

export default app;

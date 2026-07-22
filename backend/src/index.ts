import express from 'express';
import 'dotenv/config';
import { connectDatabase } from './database/connection';
import authRoutes from './routes/auth.routes';
import orderRoutes from './routes/orders.routes';
import { errorHandler } from './middlewares/error';
import { corsMiddleware } from './middlewares/cors';

const app = express();
const PORT = parseInt(process.env.PORT || '3000');

// 中间件
app.use(express.json({ limit: '10mb' }));
app.use(corsMiddleware);

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);

// 错误处理
app.use(errorHandler);

// 启动服务
const startServer = async () => {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`服务器运行在端口 ${PORT}`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
};

startServer();

import { DataSource } from 'typeorm';
import { User } from '../models/User';
import { Order } from '../models/Order';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'order_system',
  entities: [User, Order],
  synchronize: true,
  logging: process.env.NODE_ENV !== 'production',
  timezone: '+08:00'
});

export const connectDatabase = async () => {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('数据库连接成功');
    }
  } catch (error) {
    console.error('数据库连接失败:', error);
    process.exit(1);
  }
};

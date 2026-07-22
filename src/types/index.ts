// 用户角色
export type UserRole = 'user' | 'admin';

// 用户信息
export interface User {
  id: number;
  username: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

// 登录请求
export interface LoginRequest {
  username: string;
  password: string;
}

// 登录响应
export interface LoginResponse {
  token: string;
  user: User;
}

// 任务状态枚举
export enum OrderStatus {
  Pending = 'pending',
  Received = 'received',
  Submitted = 'submitted',
  Completed = 'completed'
}

// 任务信息
export interface Order {
  id: number;
  title: string;
  description: string;
  budget: number;
  deadline: string;
  status: OrderStatus;
  creatorId: number;
  receiverId: number | null;
  imageUrl?: string | null;
  creator?: User;
  receiver?: User | null;
  createdAt?: string;
  updatedAt?: string;
}

// 任务列表响应
export interface OrderListResponse {
  items: Order[];
  total: number;
}

// 创建任务请求
export interface CreateOrderRequest {
  title: string;
  description: string;
  budget: number;
  deadline: string;
  imageUrl?: string;
}

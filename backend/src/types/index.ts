export enum OrderStatus {
  Pending = 'pending',
  Received = 'received',
  Submitted = 'submitted',
  Completed = 'completed'
}

export interface JwtPayload {
  id: number;
  username: string;
  role: 'user' | 'admin';
}

export interface AuthRequest extends Express.Request {
  user?: JwtPayload;
}

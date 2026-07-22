import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User';

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 200, nullable: false })
  title: string;

  @Column({ type: 'text', nullable: false })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  budget: number;

  @Column({ type: 'datetime', nullable: false })
  deadline: Date;

  @Column({ type: 'longtext', nullable: true })
  imageUrl: string | null;

  @Column({ type: 'enum', enum: ['pending', 'received', 'submitted', 'completed'], default: 'pending' })
  status: 'pending' | 'received' | 'submitted' | 'completed';

  @Column({ type: 'int', nullable: false })
  creatorId: number;

  @Column({ type: 'int', nullable: true })
  receiverId: number | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // 关系
  @ManyToOne(() => User, user => user.orders)
  @JoinColumn({ name: 'creatorId' })
  creator: User;

  @ManyToOne(() => User, user => user.receivedOrders)
  @JoinColumn({ name: 'receiverId' })
  receiver: User;
}
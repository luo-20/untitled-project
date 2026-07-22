import { Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../database/connection';
import { Order } from '../models/Order';
import { OrderStatus } from '../types';
import { AppError } from '../errors';

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, budget, deadline, imageUrl } = req.body;
    const userId = req.user!.id;

    const orderRepository = AppDataSource.getRepository(Order);
    const order = orderRepository.create({
      title,
      description,
      budget,
      deadline: new Date(deadline),
      imageUrl: imageUrl || null,
      creatorId: userId,
      status: OrderStatus.Pending
    });

    await orderRepository.save(order);
    return res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 10, status, keyword } = req.query;

    const orderRepository = AppDataSource.getRepository(Order);
    const qb = orderRepository
      .createQueryBuilder('order')
      .leftJoin('order.creator', 'creator')
      .addSelect(['creator.id', 'creator.username'])
      .skip((Number(page) - 1) * Number(limit))
      .take(Number(limit))
      .orderBy('order.createdAt', 'DESC');

    if (status) {
      qb.andWhere('order.status = :status', { status });
    }
    if (keyword) {
      qb.andWhere('(order.title LIKE :keyword OR order.description LIKE :keyword)', {
        keyword: `%${keyword}%`
      });
    }

    const [orders, total] = await qb.getManyAndCount();
    return res.status(200).json({ items: orders, total });
  } catch (error) {
    next(error);
  }
};

export const getOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderRepository = AppDataSource.getRepository(Order);
    const order = await orderRepository
      .createQueryBuilder('order')
      .leftJoin('order.creator', 'creator')
      .addSelect(['creator.id', 'creator.username'])
      .leftJoin('order.receiver', 'receiver')
      .addSelect(['receiver.id', 'receiver.username'])
      .where('order.id = :id', { id: parseInt(req.params.id) })
      .getOne();

    if (!order) {
      throw new AppError('任务不存在', 404);
    }

    return res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

export const receiveOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const orderRepository = AppDataSource.getRepository(Order);
    const order = await orderRepository.findOne({
      where: { id: parseInt(req.params.id) }
    });

    if (!order) {
      throw new AppError('任务不存在', 404);
    }
    if (order.status !== OrderStatus.Pending) {
      throw new AppError('当前状态无法接收此任务', 400);
    }

    order.receiverId = userId;
    order.status = OrderStatus.Received;
    await orderRepository.save(order);

    return res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

export const submitOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const orderRepository = AppDataSource.getRepository(Order);
    const order = await orderRepository.findOne({
      where: { id: parseInt(req.params.id) }
    });

    if (!order) {
      throw new AppError('任务不存在', 404);
    }
    if (order.status !== OrderStatus.Received) {
      throw new AppError('当前状态无法提交此任务', 400);
    }
    if (order.receiverId !== userId) {
      throw new AppError('只有接收者才能提交完成', 403);
    }

    order.status = OrderStatus.Submitted;
    await orderRepository.save(order);

    return res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

export const completeOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const orderRepository = AppDataSource.getRepository(Order);
    const order = await orderRepository.findOne({
      where: { id: parseInt(req.params.id) }
    });

    if (!order) {
      throw new AppError('任务不存在', 404);
    }
    if (order.status !== OrderStatus.Submitted) {
      throw new AppError('当前状态无法确认完成此任务', 400);
    }
    if (order.creatorId !== userId) {
      throw new AppError('只有发布人才能确认完成', 403);
    }

    order.status = OrderStatus.Completed;
    await orderRepository.save(order);

    return res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

export const deleteOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const orderRepository = AppDataSource.getRepository(Order);
    const order = await orderRepository.findOne({
      where: { id: parseInt(req.params.id) }
    });

    if (!order) {
      throw new AppError('任务不存在', 404);
    }
    if (order.creatorId !== userId) {
      throw new AppError('无权删除此任务', 403);
    }

    await orderRepository.remove(order);
    return res.status(200).json({ message: '任务已删除' });
  } catch (error) {
    next(error);
  }
};

export default {
  createOrder,
  getOrders,
  getOrder,
  receiveOrder,
  submitOrder,
  completeOrder,
  deleteOrder
};

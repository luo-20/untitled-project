import Joi from 'joi';

export const loginUserSchema = Joi.object({
  username: Joi.string().required().min(3).max(50),
  password: Joi.string().required().min(6).max(100)
});

export const createOrderSchema = Joi.object({
  title: Joi.string().required().min(1).max(200),
  description: Joi.string().required().min(1).max(5000),
  budget: Joi.number().required().min(0),
  deadline: Joi.string().required(),
  imageUrl: Joi.string().allow('', null).max(10000000)
});

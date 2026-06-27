import Joi from 'joi';

export const updateUserSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().optional(),
    email: Joi.string().email().optional().allow(''),
    mobile: Joi.string().min(10).optional(),
    role: Joi.string().optional(),
  }).required(),
  params: Joi.object({
    id: Joi.string().required()
  }).required()
});

export const getUserSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().required()
  }).required()
});

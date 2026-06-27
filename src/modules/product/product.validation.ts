import Joi from 'joi';

export const createProductSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().required(),
    brand: Joi.string().required(),
    sku: Joi.string().required(),
    frame_type: Joi.string().required(),
    material: Joi.string().required(),
    shape: Joi.string().required(),
    gender: Joi.string().required(),
    price: Joi.number().min(0).required(),
    stock_quantity: Joi.number().integer().min(0).optional(),
    image_url: Joi.string().allow('').optional(),
    image_gallery: Joi.array().optional(),
    color: Joi.string().allow('').optional(),
    default_reminder_months: Joi.number().integer().min(1).optional(),
    description: Joi.string().optional().allow('')
  }).required()
});

export const updateProductSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().optional(),
    brand: Joi.string().optional(),
    price: Joi.number().min(0).optional(),
    stock_quantity: Joi.number().integer().min(0).optional(),
    is_active: Joi.boolean().optional(),
    image_url: Joi.string().allow('').optional(),
    image_gallery: Joi.array().optional(),
    color: Joi.string().allow('').optional(),
    frame_type: Joi.string().optional(),
    material: Joi.string().optional(),
    shape: Joi.string().optional(),
    gender: Joi.string().optional(),
    default_reminder_months: Joi.number().integer().min(1).optional(),
    description: Joi.string().optional().allow('')
  }).required(),
  params: Joi.object({
    id: Joi.string().required()
  }).required()
});

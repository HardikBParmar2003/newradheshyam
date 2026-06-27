import Joi from 'joi';

export const addToCartSchema = Joi.object({
  body: Joi.object({
    product_id: Joi.string().required().messages({
      'any.required': 'Product ID is required'
    }),
    quantity: Joi.number().integer().min(1).default(1)
  }).required()
});

export const updateCartSchema = Joi.object({
  body: Joi.object({
    quantity: Joi.number().integer().min(1).required()
  }).required(),
  params: Joi.object({
    id: Joi.string().required().messages({
      'any.required': 'Cart Item ID is required'
    })
  }).required()
});

export const deleteCartItemSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().required().messages({
      'any.required': 'Cart Item ID is required'
    })
  }).required()
});

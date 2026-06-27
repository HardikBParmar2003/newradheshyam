import Joi from 'joi';

export const createWalkInOrderSchema = Joi.object({
  body: Joi.object({
    user: Joi.object({
      name: Joi.string().min(2).required(),
      email: Joi.string().email().optional().allow(null, ''),
      mobile: Joi.string().min(10).required()
    }).required(),
    order: Joi.object({
      frame_price: Joi.number().min(0).optional(),
      glass_price: Joi.number().min(0).optional(),
      discount: Joi.number().min(0).optional(),
      total_price: Joi.number().min(0).required(),
      payment_method: Joi.string().valid('card', 'upi', 'cash', 'netbanking').default('cash'),
      reminder_months: Joi.number().integer().min(1).default(12),
      status: Joi.string().valid('pending', 'processing', 'completed', 'cancelled').optional(),
      pay_status: Joi.string().valid('pending', 'completed', 'refunded', 'failed').optional(),
      admin_notes: Joi.string().optional().allow('')
    }).required(),
    order_items: Joi.array().items(
      Joi.object({
        product_id: Joi.string().optional().allow(null, ''),
        custom_frame_name: Joi.string().optional().allow(''),
        glass_type: Joi.string().optional().allow(''),
        quantity: Joi.number().integer().min(1).default(1),
        unit_price: Joi.number().min(0).required()
      })
    ).min(1).required(),
    prescription: Joi.any().optional()
  }).required()
});

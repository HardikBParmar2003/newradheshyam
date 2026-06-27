import Joi from 'joi';

export const registerSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().min(2).required().messages({
      'string.min': 'Name is required'
    }),
    email: Joi.string().email().optional().allow(''),
    mobile: Joi.string().min(10).required().messages({
      'string.min': 'Valid mobile number is required'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters'
    }),
  }).required()
});

export const loginSchema = Joi.object({
  body: Joi.object({
    emailOrMobile: Joi.string().min(1).required().messages({
      'string.empty': 'Email or Mobile is required'
    }),
    password: Joi.string().min(1).required().messages({
      'string.empty': 'Password is required'
    }),
  }).required()
});

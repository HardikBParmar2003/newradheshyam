import Joi from 'joi';

export const sendReminderSchema = Joi.object({
  params: Joi.object({
    id: Joi.string().required().messages({
      'any.required': 'Reminder ID is required'
    })
  }).required()
});

import { validationResult } from 'express-validator';
import ApiError from '../utils/apiError.js';

const validatorMiddleware = (req, _res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    const message = formattedErrors.map((e) => e.message).join(', ');
    
    // تمرير الرسالة المجمعة + تفاصيل الحقول لو حبيت تستخدمها في errorMiddleware
    const error = new ApiError(message, 400);
    error.errors = formattedErrors; 
    
    return next(error);
  }

  next();
};

export default validatorMiddleware;
import { ApiError } from '../utils/ApiError.js';

export function validateObjectId(req, _res, next) {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) return next(new ApiError(400, 'Invalid application id'));
  next();
}

import { HttpError } from '../utils/http.js';

export function validate(source, schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      throw new HttpError(
        422,
        'VALIDATION_ERROR',
        'Dữ liệu không hợp lệ.',
        result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message })),
      );
    }
    res.locals[source] = result.data;
    next();
  };
}

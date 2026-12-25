import { HttpError, resourceNotFound } from '../utils/http.js';

export function notFound() {
  throw resourceNotFound();
}

export function handleError(error, _req, res, next) {
  if (res.headersSent) return next(error);

  let problem = error;
  if (!(problem instanceof HttpError)) {
    if (error.type === 'entity.parse.failed') {
      problem = new HttpError(400, 'BAD_REQUEST', 'JSON không hợp lệ.');
    } else if (error.type === 'entity.too.large') {
      problem = new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Dữ liệu vượt giới hạn.');
    } else {
      problem = new HttpError(500, 'INTERNAL_ERROR', 'Máy chủ gặp lỗi. Vui lòng thử lại.');
    }
  }

  res.locals.errorCode = problem.code;
  return res.status(problem.status).json({
    error: {
      code: problem.code,
      message: problem.message,
      details: problem.details ?? [],
      requestId: res.locals.requestId,
    },
  });
}

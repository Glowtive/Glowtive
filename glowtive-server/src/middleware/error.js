const multer = require('multer');

function notFound(req, res) {
  res.status(404).json({ error: 'not_found', message: `Route ${req.method} ${req.path} not found` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 20 MB)' : err.message;
    return res.status(400).json({ error: 'invalid_image', message });
  }
  if (err.status && err.code) {
    return res.status(err.status).json({ error: err.code, message: err.message, ...(err.fields && { fields: err.fields }) });
  }
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'invalid_image', message: 'Image is too large' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'bad_json', message: 'Invalid JSON body' });
  console.error(err);
  res.status(500).json({ error: 'server_error', message: 'Something went wrong, please try again' });
}

module.exports = { notFound, errorHandler };

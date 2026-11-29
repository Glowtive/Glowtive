const multer = require('multer');
const HttpError = require('../utils/httpError');

// keeps the photo in memory (we send it to the AI, then save it to /uploads)
module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpe?g|png|webp|heic|heif)$/i.test(file.mimetype)) cb(null, true);
    else cb(new HttpError(400, 'invalid_image', 'Please upload a JPG, PNG or WEBP image'));
  },
});

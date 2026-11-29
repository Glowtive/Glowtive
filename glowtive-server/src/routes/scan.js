const express = require('express');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const HttpError = require('../utils/httpError');

const router = express.Router();

// POST /api/scan  (multipart/form-data, field "image")
router.post('/', requireAuth, upload.single('image'), async (req, res) => {
  // phones send { imageBase64, mimeType } JSON; web sends multipart "image"
  if (!req.file && req.body?.imageBase64) {
    const mimetype = /^image\/(jpe?g|png|webp)$/.test(req.body.mimeType) ? req.body.mimeType : 'image/jpeg';
    req.file = { buffer: Buffer.from(String(req.body.imageBase64).replace(/^data:[^,]+,/, ''), 'base64'), mimetype };
  }
  if (!req.file || !req.file.buffer?.length) throw new HttpError(400, 'invalid_image', 'Please attach a product photo');
  console.log(`📷 scan from user ${req.user.UserID}: ${(req.file.buffer.length / 1024).toFixed(0)} KB`);

  // category the user chose before scanning (Choose Product Category, Table 19)
  const chosenCategory = ['cosmetics', 'skincare'].includes(req.body?.category) ? req.body.category : null;

  // User.ProvideProductImage → ImageAnalyzer.AnalyzeImage / ExtractIngredients (class diagram)
  res.json(await req.user.ProvideProductImage(req.file, chosenCategory));
});

module.exports = router;

const { Router } = require('express');
const crypto = require('crypto');
const multer = require('multer');
const sanitizeHtml = require('sanitize-html');
const Blog = require('../models/Blog');
const cloudinary = require('../config/cloudinary');

const router = Router();
const editableFields = ['title', 'content', 'excerpt', 'coverImage', 'author', 'tags', 'status'];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) {
      const error = new Error('Only JPEG, PNG, WebP, or GIF images can be uploaded.');
      error.status = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
});

const sanitizeOptions = {
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    'img',
    'h1',
    'h2',
    'figure',
    'figcaption',
    'pre',
  ],
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    a: ['href', 'name', 'target', 'rel'],
    figure: ['class', 'data-align'],
    img: ['src', 'alt', 'title', 'width', 'height'],
    code: ['class'],
    pre: ['class'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }, true),
  },
};

function requireAuthor(req, res, next) {
  const expectedToken = process.env.BLOG_ADMIN_TOKEN;
  if (!expectedToken) {
    return res.status(503).json({ error: 'Blog authoring is not configured on the server.' });
  }
  const suppliedToken = req.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
  const expected = Buffer.from(expectedToken);
  const supplied = Buffer.from(suppliedToken);
  const valid = expected.length === supplied.length
    && crypto.timingSafeEqual(expected, supplied);
  if (!valid) return res.status(401).json({ error: 'Author access is required.' });
  next();
}

function pickBlogFields(req, _res, next) {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body
    : {};
  req.body = Object.fromEntries(
    editableFields
      .filter((field) => Object.hasOwn(body, field))
      .map((field) => [field, body[field]])
  );
  next();
}

function normalizeTags(req, _res, next) {
  if (typeof req.body.tags === 'string') {
    req.body.tags = req.body.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  if (Array.isArray(req.body.tags)) {
    req.body.tags = [...new Set(req.body.tags.map((tag) => String(tag).trim()).filter(Boolean))];
  }
  if (typeof req.body.content === 'string') {
    req.body.content = sanitizeHtml(req.body.content, sanitizeOptions);
  }
  if (typeof req.body.coverImage === 'string' && req.body.coverImage.trim()) {
    try {
      const coverUrl = new URL(req.body.coverImage);
      if (!['http:', 'https:'].includes(coverUrl.protocol)) throw new Error('Invalid URL protocol.');
    } catch {
      const error = new Error('Cover image must be a valid HTTP or HTTPS URL.');
      error.status = 400;
      next(error);
      return;
    }
  }
  next();
}

function articleResponse(article) {
  const result = article.toObject();
  result.content = sanitizeHtml(result.content, sanitizeOptions);
  return result;
}

router.get('/', (req, res, next) => {
  if (req.query.authoring === 'true') return requireAuthor(req, res, next);
  next();
}, async (req, res) => {
  const filter = req.query.authoring === 'true' ? {} : { status: 'published' };
  const articles = await Blog.find(filter).sort({ createdAt: -1 });
  res.json(articles.map(articleResponse));
});

router.get('/slug/:slug', async (req, res) => {
  const article = await Blog.findOne({ slug: req.params.slug, status: 'published' });
  if (!article) return res.status(404).json({ error: 'Article not found.' });
  res.json(articleResponse(article));
});

router.post('/media', requireAuthor, upload.single('image'), async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Choose an image to upload.' });
  }
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return res.status(503).json({ error: 'Cloudinary upload is not configured on the server.' });
  }

  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'wakili/blog', resource_type: 'image' },
        (error, uploaded) => error ? reject(error) : resolve(uploaded)
      );
      stream.end(req.file.buffer);
    });
    res.status(201).json({ url: result.secure_url });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireAuthor, pickBlogFields, normalizeTags, async (req, res) => {
  const article = await Blog.create(req.body);
  res.status(201).json(articleResponse(article));
});

router.get('/:id', requireAuthor, async (req, res) => {
  const article = await Blog.findById(req.params.id);
  if (!article) return res.status(404).json({ error: 'Article not found.' });
  res.json(articleResponse(article));
});

router.patch('/:id', requireAuthor, pickBlogFields, normalizeTags, async (req, res) => {
  const article = await Blog.findById(req.params.id);
  if (!article) return res.status(404).json({ error: 'Article not found.' });

  for (const field of editableFields) {
    if (Object.hasOwn(req.body, field)) article[field] = req.body[field];
  }
  await article.save();
  res.json(articleResponse(article));
});

router.delete('/:id', requireAuthor, async (req, res) => {
  const article = await Blog.findByIdAndDelete(req.params.id);
  if (!article) return res.status(404).json({ error: 'Article not found.' });
  res.status(204).end();
});

module.exports = router;

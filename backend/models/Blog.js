const mongoose = require('mongoose');

function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'article';
}

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, trim: true },
    content: { type: String, required: true, default: '' },
    excerpt: { type: String, trim: true, maxlength: 320, default: '' },
    coverImage: { type: String, trim: true, default: '' },
    author: { type: String, trim: true, default: 'Wakili Legal Team' },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

blogSchema.pre('validate', async function generateUniqueSlug() {
  if (this.status === 'published' && (!this.publishedAt || this.isModified('status'))) {
    this.publishedAt = new Date();
  }
  if (!this.isNew && !this.isModified('title') && this.slug) return;

  const baseSlug = slugify(this.title || '');
  let candidate = baseSlug;
  let suffix = 2;
  while (await this.constructor.exists({ slug: candidate, _id: { $ne: this._id } })) {
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
  this.slug = candidate;
});

module.exports = mongoose.model('Blog', blogSchema);

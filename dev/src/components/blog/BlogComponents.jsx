import { lazy, Suspense, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock3,
  FilePenLine,
  ImagePlus,
  Plus,
  Search,
  Send,
  Tag,
  Trash2,
} from 'lucide-react';

const BlogEditor = lazy(() => import('./BlogEditor.jsx'));

const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric', year: 'numeric' });

export function BlogHeader({ mode, onModeChange, onCreate }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 text-sm font-medium text-stone-500">Insights & updates</p>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">Wakili Journal</h1>
        <p className="mt-1 text-sm text-stone-500">Thoughtful guidance and updates from our team.</p>
      </div>
      <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white p-1 shadow-sm">
        <button type="button" onClick={() => onModeChange('reader')} className={`rounded-md px-3 py-2 text-sm font-medium ${mode === 'reader' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
          <span className="inline-flex items-center gap-2"><BookOpen size={16} /> Reader</span>
        </button>
        <button type="button" onClick={() => onModeChange('author')} className={`rounded-md px-3 py-2 text-sm font-medium ${mode === 'author' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
          <span className="inline-flex items-center gap-2"><FilePenLine size={16} /> Author studio</span>
        </button>
        {mode === 'author' && (
          <button type="button" onClick={onCreate} className="ml-1 inline-flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-700">
            <Plus size={16} /> New article
          </button>
        )}
      </div>
    </header>
  );
}

export function BlogAlert({ error, notice, onDismiss }) {
  if (!error && !notice) return null;
  return (
    <div role={error ? 'alert' : 'status'} className={`mb-5 flex items-start justify-between gap-3 rounded-lg border p-3 text-sm ${
      error ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'
    }`}>
      <p>{error || notice}</p>
      <button type="button" onClick={onDismiss} aria-label="Dismiss message" className="opacity-70 hover:opacity-100">×</button>
    </div>
  );
}

export function BlogAuthorAccess({ onClose, onSubmit, error, submitting }) {
  const [token, setToken] = useState('');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="author-access-title" className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl">
        <h2 id="author-access-title" className="text-lg font-semibold text-stone-900">Author access</h2>
        <p className="mt-1 text-sm leading-6 text-stone-500">Enter the blog admin token configured on the backend. It is kept in memory for this page session.</p>
        {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
        <form className="mt-4 space-y-4" onSubmit={(event) => {
          event.preventDefault();
          onSubmit(token);
        }}>
          <label className="block text-sm font-medium text-stone-700">
            Admin token
            <input autoFocus required type="password" autoComplete="current-password" value={token} onChange={(event) => setToken(event.target.value)} className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-500" />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-stone-200 px-4 py-2 text-sm text-stone-700">Cancel</button>
            <button disabled={submitting} type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{submitting ? 'Checking…' : 'Continue'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function BlogReader({ articles, selectedTag, onTagChange, onOpen, isLoading }) {
  const tags = [...new Set(articles.flatMap((article) => article.tags || []))].sort((a, b) => a.localeCompare(b));
  const filtered = selectedTag ? articles.filter((article) => article.tags?.includes(selectedTag)) : articles;

  if (isLoading) return <LoadingState />;
  return (
    <div>
      <section className="mb-6 rounded-2xl bg-stone-900 px-6 py-10 text-white sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">The Wakili journal</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">Clear perspectives for the decisions that matter.</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-stone-300">Explore practical notes, updates, and insights from our legal team.</p>
      </section>
      {tags.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onTagChange('')} className={`rounded-full px-3 py-1.5 text-xs font-medium ${!selectedTag ? 'bg-amber-100 text-amber-900' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}>All topics</button>
          {tags.map((tag) => (
            <button key={tag} type="button" onClick={() => onTagChange(tag)} className={`rounded-full px-3 py-1.5 text-xs font-medium ${selectedTag === tag ? 'bg-amber-100 text-amber-900' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}>
              {tag}
            </button>
          ))}
        </div>
      )}
      {filtered.length === 0 ? (
        <EmptyState title={articles.length ? 'No articles in this topic' : 'No published articles yet'} message={articles.length ? 'Try another topic filter.' : 'Published articles will appear here.'} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((article) => (
            <button key={article._id} type="button" onClick={() => onOpen(article)} className="group overflow-hidden rounded-xl border border-stone-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <ArticleCover article={article} />
              <div className="p-5">
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {(article.tags || []).slice(0, 2).map((tag) => <span key={tag} className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">{tag}</span>)}
                </div>
                <h3 className="text-lg font-semibold leading-snug text-stone-900 group-hover:text-amber-800">{article.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-stone-600">{article.excerpt || getExcerpt(article.content)}</p>
                <ArticleMeta article={article} />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ArticleReader({ article, onBack }) {
  return (
    <article className="mx-auto max-w-4xl">
      <button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900"><ArrowLeft size={16} /> All articles</button>
      {article.coverImage && <img src={article.coverImage} alt="" className="mb-8 max-h-[460px] w-full rounded-2xl object-cover" />}
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex flex-wrap gap-2">{(article.tags || []).map((tag) => <span key={tag} className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">{tag}</span>)}</div>
        <h2 className="text-3xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-5xl">{article.title}</h2>
        {article.excerpt && <p className="mt-4 text-lg leading-7 text-stone-600">{article.excerpt}</p>}
        <ArticleMeta article={article} />
        <div className="blog-article-content mt-8 border-t border-stone-200 pt-8" dangerouslySetInnerHTML={{ __html: article.content }} />
      </div>
    </article>
  );
}

export function BlogAuthoring({ articles, search, onSearch, onCreate, onEdit, onToggleStatus, onDelete, onPreview, busyId }) {
  const query = search.trim().toLowerCase();
  const filtered = articles.filter((article) => (
    !query || [article.title, article.slug, ...(article.tags || [])]
      .some((value) => value?.toLowerCase().includes(query))
  ));

  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 p-4">
        <div><h2 className="font-semibold text-stone-900">Articles</h2><p className="mt-1 text-sm text-stone-500">{articles.length} total</p></div>
        <label className="relative block w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search articles" className="w-full rounded-lg border border-stone-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-amber-500" />
        </label>
      </div>
      {filtered.length === 0 ? (
        <EmptyState title="No articles found" message="Create a new article or try a different search." action={<button type="button" onClick={onCreate} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white"><Plus size={16} /> New article</button>} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr><th className="px-4 py-3 font-semibold">Article</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Updated</th><th className="px-4 py-3 text-right font-semibold">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((article) => (
                <tr key={article._id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-stone-800">{article.title}</p>
                    <p className="mt-0.5 text-xs text-stone-500">/{article.slug}</p>
                  </td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${article.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-600'}`}>{article.status}</span></td>
                  <td className="px-4 py-3 text-stone-500">{dateFormat.format(new Date(article.updatedAt))}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => onEdit(article)} className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50">Edit</button>
                      <button type="button" disabled={busyId === article._id} onClick={() => onToggleStatus(article)} className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50">
                        {article.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      {article.status === 'published' && <button type="button" onClick={() => onPreview(article)} className="inline-flex items-center rounded-lg border border-stone-200 px-2 text-stone-500 hover:bg-stone-50" aria-label="Preview published article"><ArrowUpRight size={15} /></button>}
                      <button type="button" disabled={busyId === article._id} onClick={() => onDelete(article)} className="rounded-lg p-1.5 text-rose-700 hover:bg-rose-50 disabled:opacity-50" aria-label={`Delete ${article.title}`}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function BlogArticleForm({
  article,
  form,
  onChange,
  onClose,
  onSubmit,
  saving,
  editorError,
  onEditorError,
  onCoverUpload,
  coverUploading,
  authToken,
}) {
  const slugPreview = slugify(form.title) || 'article-slug';
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-stone-950/40 p-3 sm:p-6" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-label={article ? 'Edit article' : 'New article'} className="mx-auto max-w-5xl rounded-2xl bg-stone-50 shadow-2xl">
        <div className="sticky top-0 z-20 flex items-center justify-between rounded-t-2xl border-b border-stone-200 bg-white px-5 py-3">
          <div><h2 className="font-semibold text-stone-900">{article ? 'Edit article' : 'New article'}</h2><p className="text-xs text-stone-500">/{slugPreview}</p></div>
          <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-stone-600 hover:bg-stone-100">Close</button>
        </div>
        <form className="space-y-5 p-4 sm:p-6" onSubmit={(event) => {
          event.preventDefault();
          onSubmit(form);
        }}>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
            <div className="space-y-4">
              <input required maxLength={180} value={form.title} onChange={(event) => onChange((current) => ({ ...current, title: event.target.value }))} placeholder="Article title" className="w-full border-0 bg-transparent px-1 py-2 text-3xl font-semibold tracking-tight text-stone-900 outline-none placeholder:text-stone-300" />
              <textarea rows={2} maxLength={320} value={form.excerpt} onChange={(event) => onChange((current) => ({ ...current, excerpt: event.target.value }))} placeholder="A short summary for article cards..." className="w-full resize-y rounded-lg border border-stone-200 bg-white p-3 text-sm leading-6 outline-none focus:border-amber-500" />
              {editorError && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{editorError}</p>}
              <BlogEditorContent content={form.content} onChange={(content) => onChange((current) => ({ ...current, content }))} onError={onEditorError} authToken={authToken} />
            </div>
            <aside className="space-y-4 rounded-xl border border-stone-200 bg-white p-4">
              <h3 className="font-semibold text-stone-900">Article settings</h3>
              <label className="block text-xs font-semibold uppercase tracking-wide text-stone-500">Author<input required maxLength={100} value={form.author} onChange={(event) => onChange((current) => ({ ...current, author: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-stone-800 outline-none focus:border-amber-500" /></label>
              <label className="block text-xs font-semibold uppercase tracking-wide text-stone-500">Tags<input value={form.tags} onChange={(event) => onChange((current) => ({ ...current, tags: event.target.value }))} placeholder="Legal tips, Updates" className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-stone-800 outline-none focus:border-amber-500" /></label>
              <label className="block text-xs font-semibold uppercase tracking-wide text-stone-500">Cover image URL<input type="url" value={form.coverImage} onChange={(event) => onChange((current) => ({ ...current, coverImage: event.target.value }))} placeholder="Upload or paste image URL" className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-stone-800 outline-none focus:border-amber-500" /></label>
              <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-stone-300 px-3 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50">
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(event) => {
                  onCoverUpload(event.target.files?.[0]);
                  event.target.value = '';
                }} />
                <span className="inline-flex items-center gap-2"><ImagePlus size={15} /> {coverUploading ? 'Uploading…' : 'Upload cover image'}</span>
              </label>
              {form.coverImage && <img src={form.coverImage} alt="Cover preview" className="h-32 w-full rounded-lg object-cover" />}
              <label className="block text-xs font-semibold uppercase tracking-wide text-stone-500">Publishing status
                <select value={form.status} onChange={(event) => onChange((current) => ({ ...current, status: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-stone-800 outline-none focus:border-amber-500">
                  <option value="draft">Draft</option><option value="published">Published</option>
                </select>
              </label>
              <p className="rounded-lg bg-stone-50 p-3 text-xs leading-5 text-stone-500">Images upload securely through the backend to Cloudinary. Article HTML is sanitized before storage.</p>
            </aside>
          </div>
          <div className="sticky bottom-0 flex justify-end gap-2 border-t border-stone-200 bg-stone-50 py-3">
            <button type="button" onClick={onClose} className="rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700">Cancel</button>
            <button disabled={saving} type="submit" className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60">
              {form.status === 'published' ? <Send size={15} /> : <FilePenLine size={15} />}
              {saving ? 'Saving…' : form.status === 'published' ? 'Publish article' : 'Save draft'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function BlogEditorContent({ content, onChange, onError, authToken }) {
  return (
    <Suspense fallback={<div className="min-h-96 animate-pulse rounded-lg bg-stone-100" />}>
      <BlogEditor content={content} onChange={onChange} onError={onError} authToken={authToken} />
    </Suspense>
  );
}

function ArticleCover({ article }) {
  return article.coverImage ? (
    <img src={article.coverImage} alt="" className="h-48 w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
  ) : (
    <div className="flex h-48 items-center justify-center bg-gradient-to-br from-stone-200 via-stone-100 to-amber-100">
      <BookOpen size={34} className="text-stone-400" />
    </div>
  );
}

function ArticleMeta({ article }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-stone-100 pt-4 text-xs text-stone-500">
      <span className="font-medium text-stone-700">{article.author || 'Wakili Legal Team'}</span>
      <span className="inline-flex items-center gap-1"><CalendarDays size={13} />{dateFormat.format(new Date(article.publishedAt || article.createdAt))}</span>
      <span className="inline-flex items-center gap-1"><Clock3 size={13} />{readingTime(article.content)} min read</span>
    </div>
  );
}

function EmptyState({ title, message, action }) {
  return <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center"><Tag size={25} className="mx-auto mb-3 text-stone-300" /><h3 className="font-medium text-stone-800">{title}</h3><p className="mt-1 text-sm text-stone-500">{message}</p>{action}</div>;
}

function LoadingState() {
  return <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="animate-pulse overflow-hidden rounded-xl border border-stone-200 bg-white"><div className="h-48 bg-stone-100" /><div className="space-y-3 p-5"><div className="h-4 w-2/3 rounded bg-stone-100" /><div className="h-4 rounded bg-stone-100" /><div className="h-4 w-1/2 rounded bg-stone-100" /></div></div>)}</div>;
}

function getExcerpt(html = '') {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > 150 ? `${text.slice(0, 147)}...` : text;
}

function readingTime(html = '') {
  const words = html.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

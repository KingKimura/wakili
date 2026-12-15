import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  ArticleReader,
  BlogAlert,
  BlogArticleForm,
  BlogAuthorAccess,
  BlogAuthoring,
  BlogHeader,
  BlogReader,
} from '../components/blog/BlogComponents.jsx';
import { API_URL } from '../utils/schedule.js';

const BLOGS_URL = `${API_URL}/api/blogs`;
const MEDIA_URL = `${BLOGS_URL}/media`;
const emptyArticle = {
  title: '',
  content: '<p></p>',
  excerpt: '',
  coverImage: '',
  author: 'Wakili Legal Team',
  tags: '',
  status: 'draft',
};

function getErrorMessage(error) {
  return error.response?.data?.error || error.message || 'An unexpected request error occurred.';
}

function articleToForm(article) {
  return {
    title: article.title || '',
    content: article.content || '<p></p>',
    excerpt: article.excerpt || '',
    coverImage: article.coverImage || '',
    author: article.author || 'Wakili Legal Team',
    tags: (article.tags || []).join(', '),
    status: article.status || 'draft',
  };
}

export default function Blog() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [mode, setMode] = useState('reader');
  const [adminToken, setAdminToken] = useState('');
  const [isAccessOpen, setIsAccessOpen] = useState(false);
  const [isCheckingAccess, setIsCheckingAccess] = useState(false);
  const [accessError, setAccessError] = useState('');
  const [publishedArticles, setPublishedArticles] = useState([]);
  const [authorArticles, setAuthorArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [selectedTag, setSelectedTag] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyArticle);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyArticleId, setBusyArticleId] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editorError, setEditorError] = useState('');

  const handleEditorError = useCallback((message) => setEditorError(message), []);

  useEffect(() => {
    let active = true;
    async function loadArticles() {
      setIsLoading(true);
      const publishedResult = await Promise.allSettled([axios.get(BLOGS_URL)]).then(([result]) => result);
      if (!active) return;

      if (publishedResult.status === 'fulfilled' && Array.isArray(publishedResult.value.data)) {
        setPublishedArticles(publishedResult.value.data);
      } else {
        setError(`Published articles could not be loaded: ${getErrorMessage(
          publishedResult.status === 'rejected'
            ? publishedResult.reason
            : new Error('Unexpected response from the server.')
        )}`);
      }

      setIsLoading(false);
    }

    loadArticles();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!adminToken) return () => { active = false; };
    axios.get(`${BLOGS_URL}?authoring=true`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then(({ data }) => {
      if (active && Array.isArray(data)) {
        setAuthorArticles(data);
        setError('');
      }
    }).catch((requestError) => {
      if (active) {
        setAdminToken('');
        setMode('reader');
        setError(`Author access failed: ${getErrorMessage(requestError)}`);
      }
    });
    return () => { active = false; };
  }, [adminToken]);

  useEffect(() => {
    let active = true;
    if (!slug) return () => { active = false; };

    axios.get(`${BLOGS_URL}/slug/${encodeURIComponent(slug)}`)
      .then(({ data }) => {
        if (active) {
          setSelectedArticle(data);
          setMode('reader');
          setError('');
        }
      })
      .catch((requestError) => {
        if (active) {
          setSelectedArticle(null);
          setError(`Article could not be opened: ${getErrorMessage(requestError)}`);
        }
      });
    return () => { active = false; };
  }, [slug]);

  function openNewArticle() {
    setSelectedArticle(null);
    setForm(emptyArticle);
    setEditorError('');
    setIsFormOpen(true);
  }

  function changeMode(nextMode) {
    if (nextMode === 'author' && !adminToken) {
      setAccessError('');
      setIsAccessOpen(true);
      return;
    }
    setMode(nextMode);
    if (slug) navigate('/blog');
  }

  async function verifyAuthorAccess(token) {
    setIsCheckingAccess(true);
    setAccessError('');
    try {
      const { data } = await axios.get(`${BLOGS_URL}?authoring=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!Array.isArray(data)) throw new Error('Unexpected response from the server.');
      setAdminToken(token);
      setAuthorArticles(data);
      setMode('author');
      setIsAccessOpen(false);
      if (slug) navigate('/blog');
      setError('');
    } catch (requestError) {
      setAccessError(getErrorMessage(requestError));
    } finally {
      setIsCheckingAccess(false);
    }
  }

  function openEditArticle(article) {
    setSelectedArticle(article);
    setForm(articleToForm(article));
    setEditorError('');
    setIsFormOpen(true);
  }

  function openArticle(article) {
    navigate(`/blog/${encodeURIComponent(article.slug)}`);
    setMode('reader');
    setSelectedTag('');
  }

  async function saveArticle(values) {
    if (!values.content || values.content.replace(/<[^>]*>/g, '').trim().length === 0) {
      setEditorError('Add some article content before saving.');
      return;
    }

    const payload = {
      title: values.title.trim(),
      content: values.content,
      excerpt: values.excerpt.trim(),
      coverImage: values.coverImage.trim(),
      author: values.author.trim(),
      tags: values.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      status: values.status,
    };
    setSaving(true);
    try {
      const response = selectedArticle?._id
        ? await axios.patch(`${BLOGS_URL}/${selectedArticle._id}`, payload, {
          headers: { Authorization: `Bearer ${adminToken}` },
        })
        : await axios.post(BLOGS_URL, payload, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      const saved = response.data;
      setAuthorArticles((current) => selectedArticle?._id
        ? current.map((article) => article._id === saved._id ? saved : article)
        : [saved, ...current]);
      setPublishedArticles((current) => {
        if (saved.status !== 'published') return current.filter((article) => article._id !== saved._id);
        return selectedArticle?._id && current.some((article) => article._id === saved._id)
          ? current.map((article) => article._id === saved._id ? saved : article)
          : [saved, ...current];
      });
      setIsFormOpen(false);
      setError('');
      setNotice(saved.status === 'published' ? 'Article published.' : 'Draft saved.');
    } catch (requestError) {
      setError(`Article could not be saved: ${getErrorMessage(requestError)}`);
    } finally {
      setSaving(false);
    }
  }

  async function toggleArticleStatus(article) {
    const status = article.status === 'published' ? 'draft' : 'published';
    setBusyArticleId(article._id);
    try {
      const { data } = await axios.patch(`${BLOGS_URL}/${article._id}`, { status }, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      setAuthorArticles((current) => current.map((item) => item._id === data._id ? data : item));
      setPublishedArticles((current) => status === 'published'
        ? [data, ...current.filter((item) => item._id !== data._id)]
        : current.filter((item) => item._id !== data._id));
      setError('');
      setNotice(status === 'published' ? 'Article published.' : 'Article moved to drafts.');
    } catch (requestError) {
      setError(`Article status could not be changed: ${getErrorMessage(requestError)}`);
    } finally {
      setBusyArticleId('');
    }
  }

  async function deleteArticle(article) {
    if (!window.confirm(`Delete "${article.title}"? This cannot be undone.`)) return;
    setBusyArticleId(article._id);
    try {
      await axios.delete(`${BLOGS_URL}/${article._id}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      setAuthorArticles((current) => current.filter((item) => item._id !== article._id));
      setPublishedArticles((current) => current.filter((item) => item._id !== article._id));
      setError('');
      setNotice('Article deleted.');
    } catch (requestError) {
      setError(`Article could not be deleted: ${getErrorMessage(requestError)}`);
    } finally {
      setBusyArticleId('');
    }
  }

  async function uploadCover(file) {
    if (!file) return;
    const uploadData = new FormData();
    uploadData.append('image', file);
    setUploadingCover(true);
    setEditorError('');
    try {
      const { data } = await axios.post(MEDIA_URL, uploadData, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      setForm((current) => ({ ...current, coverImage: data.url }));
    } catch (uploadError) {
      setEditorError(getErrorMessage(uploadError));
    } finally {
      setUploadingCover(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] text-stone-800">
      <BlogHeader
        mode={mode}
        onModeChange={changeMode}
        onCreate={openNewArticle}
      />
      <BlogAlert error={error} notice={notice} onDismiss={() => { setError(''); setNotice(''); }} />

      {slug ? (
        selectedArticle ? <ArticleReader article={selectedArticle} onBack={() => navigate('/blog')} /> : !error && <LoadingState />
      ) : mode === 'reader' ? (
        <BlogReader
          articles={publishedArticles}
          selectedTag={selectedTag}
          onTagChange={setSelectedTag}
          onOpen={openArticle}
          isLoading={isLoading}
        />
      ) : (
        <BlogAuthoring
          articles={authorArticles}
          search={search}
          onSearch={setSearch}
          onCreate={openNewArticle}
          onEdit={openEditArticle}
          onPreview={openArticle}
          onToggleStatus={toggleArticleStatus}
          onDelete={deleteArticle}
          busyId={busyArticleId}
        />
      )}

      {isFormOpen && (
        <BlogArticleForm
          key={selectedArticle?._id || 'new-article'}
          article={selectedArticle}
          form={form}
          onChange={setForm}
          onClose={() => setIsFormOpen(false)}
          onSubmit={saveArticle}
          saving={saving}
          editorError={editorError}
          onEditorError={handleEditorError}
          onCoverUpload={uploadCover}
          coverUploading={uploadingCover}
          authToken={adminToken}
        />
      )}
      {isAccessOpen && (
        <BlogAuthorAccess
          onClose={() => setIsAccessOpen(false)}
          onSubmit={verifyAuthorAccess}
          error={accessError}
          submitting={isCheckingAccess}
        />
      )}
    </div>
  );
}

function LoadingState() {
  return <div className="mx-auto h-96 max-w-4xl animate-pulse rounded-2xl bg-stone-100" />;
}

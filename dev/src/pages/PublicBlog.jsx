import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArticleReader, BlogAlert, BlogReader } from '../components/blog/BlogComponents.jsx';
import { API_URL } from '../utils/schedule.js';

const BLOGS_URL = `${API_URL}/api/blogs`;
const LOGO = '/logo.png';

function getErrorMessage(error) {
  return error.response?.data?.error || error.message || 'An unexpected request error occurred.';
}

// Public, read-only blog. No author toggle, no tokens, no editing.
// Only calls the public endpoints: GET /api/blogs and GET /api/blogs/slug/:slug
export default function PublicBlog() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [articles, setArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [selectedTag, setSelectedTag] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Load the list of published articles
  useEffect(() => {
    let active = true;
    axios
      .get(BLOGS_URL)
      .then(({ data }) => {
        if (!active) return;
        if (Array.isArray(data)) setArticles(data);
        else setError('Articles could not be loaded: unexpected response from the server.');
      })
      .catch((e) => active && setError(`Articles could not be loaded: ${getErrorMessage(e)}`))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  // Load a single article when the URL has a slug
  useEffect(() => {
    let active = true;
    if (!slug) {
      setSelectedArticle(null);
      return () => {
        active = false;
      };
    }
    setSelectedArticle(null);
    axios
      .get(`${BLOGS_URL}/slug/${encodeURIComponent(slug)}`)
      .then(({ data }) => {
        if (active) {
          setSelectedArticle(data);
          setError('');
          window.scrollTo({ top: 0 });
        }
      })
      .catch((e) => active && setError(`Article could not be opened: ${getErrorMessage(e)}`));
    return () => {
      active = false;
    };
  }, [slug]);

  const openArticle = (article) => {
    navigate(`/blog/${encodeURIComponent(article.slug)}`);
    setSelectedTag('');
  };

  return (
    <div className="min-h-screen bg-white text-stone-800">
      <header className="border-b border-[#4A2E1E] bg-[#2A1810]">
        <div className="mx-auto flex h-[72px] w-full max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-3 leading-tight">
            <img
              src={LOGO}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="h-10 w-auto flex-none rounded-3xl bg-white p-1"
            />
            <div className="truncate">
              <b className="block truncate font-serif text-lg font-medium text-white sm:text-xl">
                Kevin Titus Wamae
              </b>
              <span className="block truncate text-[11px] text-[#D9C5AE] sm:text-xs">Insights</span>
            </div>
          </Link>
          <nav aria-label="Blog" className="flex items-center gap-5 text-sm">
            <Link to="/blog" className="text-[#EDE4D8] hover:text-white">
              All articles
            </Link>
            <Link
              to="/"
              className="bg-[#B5470C] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#913809]"
            >
              Back to site
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] py-6">
        <BlogAlert error={error} notice="" onDismiss={() => setError('')} />

        {slug ? (
          selectedArticle ? (
            <ArticleReader article={selectedArticle} onBack={() => navigate('/blog')} />
          ) : (
            !error && <div className="mx-auto h-96 max-w-4xl animate-pulse rounded-2xl bg-stone-100" />
          )
        ) : (
          <BlogReader
            articles={articles}
            selectedTag={selectedTag}
            onTagChange={setSelectedTag}
            onOpen={openArticle}
            isLoading={isLoading}
          />
        )}
      </main>
    </div>
  );
}
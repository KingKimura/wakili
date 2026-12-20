import { lazy, Suspense, useState } from 'react';
import { ChevronLeft, ChevronRight, Home, Calendar, BookOpen, Users, MessageSquare, Moon, Sun } from 'lucide-react';
import { Link, useLocation, Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './AdminDashboard.jsx';
const Schedule = lazy(() => import('./Schedule.jsx'));
const Clients = lazy(() => import('./Clients.jsx'));
const Blog = lazy(() => import('./Blog.jsx'));

export default function AppLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const location = useLocation();

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const newValue = !prev;
      if (newValue) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return newValue;
    });
  };

  // Inside Admin.jsx menuItems
const menuItems = [
  { id: 'home', label: 'Home', icon: Home, path: '/admin/home' },
  { id: 'schedule', label: 'Schedule', icon: Calendar, path: '/admin/schedule' },
  { id: 'blog', label: 'Blog', icon: BookOpen, path: '/admin/blog' },
  { id: 'clients', label: 'Clients', icon: Users, path: '/admin/clients' },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare, path: '/admin/feedback' },
];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-stone-900 transition-colors">
      {/* Sidemenu */}
      <div
        className={`${
          isCollapsed ? 'w-20' : 'w-[220px]'
        } bg-stone-900 text-gray-100 transition-all duration-300 ease-in-out flex flex-col`}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-stone-700">
          {!isCollapsed && (
            <h1 className="text-xl font-bold text-white">
              Law Firm
            </h1>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-stone-800 transition-colors ml-auto text-stone-300"
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-6 px-3 overflow-y-auto custom-scrollbar [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-stone-800 [&::-webkit-scrollbar-thumb]:bg-stone-600 [&::-webkit-scrollbar-thumb:hover]:bg-stone-500">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

            return (
              <Link 
                key={item.id}
                to={item.path}
                className={`group relative w-full flex items-center gap-3 px-3 py-3 mb-2 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-amber-600 text-white shadow-lg shadow-amber-500/30'
                    : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`}
              >
                <Icon size={20} className="flex-shrink-0" />
                {!isCollapsed && (
                  <div>
                    <span className="font-medium text-sm block">{item.label}</span>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-stone-700">
          <button
            onClick={toggleDarkMode}
            className="w-full mb-4 flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-stone-800 text-stone-300 hover:text-white transition-colors"
          >
            {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
            {!isCollapsed && <span>Toggle Theme</span>}
          </button>
          <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="w-10 h-10 rounded-full bg-stone-700 flex items-center justify-center font-bold flex-shrink-0 text-white">
              L
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Legal Counsel</p>
                <p className="text-xs text-slate-400 truncate">user@lawfirm.com</p>
              </div>
            )}
          </div>
        </div>
      </div>

      

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto bg-white dark:bg-stone-900 transition-colors">
        <div className="p-6">
         <Routes>
  <Route index element={<Navigate to="home" replace />} />
  <Route path="home" element={<AdminDashboard />} />
  <Route path="schedule" element={<Suspense fallback={<PageLoading />}><Schedule /></Suspense>} />
  <Route path="blog" element={<Suspense fallback={<PageLoading />}><Blog /></Suspense>} />
  <Route path="blog/:slug" element={<Suspense fallback={<PageLoading />}><Blog /></Suspense>} />
  <Route path="clients" element={<Suspense fallback={<PageLoading />}><Clients /></Suspense>} />
  <Route path="feedback" element={<h2 className="text-3xl font-bold dark:text-white">Feedback</h2>} />
  <Route path="*" element={<h2 className="text-3xl font-bold dark:text-white">404: Page Not Found</h2>} />
</Routes>
        </div>
      </div>
    </div>
  );
}

function PageLoading() {
  return <div className="p-8 text-sm text-stone-500">Loading page…</div>;
}
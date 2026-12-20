import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ClientHomepage from './pages/ClientHomepage.jsx';
import Login from './pages/Login.jsx';

import AdminLayout from './pages/Admin.jsx';
import PublicBlog from './pages/PublicBlog.jsx';


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<ClientHomepage />} />
        <Route path="/login" element={<Login />} />
      
<Route path="/login" element={<Login />} />
<Route path="/blog" element={<PublicBlog />} />
<Route path="/blog/:slug" element={<PublicBlog />} />


        {/* Protected admin routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin/*" element={<AdminLayout />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
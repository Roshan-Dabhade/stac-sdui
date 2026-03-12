// src/router.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import TemplatesPage from './pages/TemplatesPage';
import EditorPage from './pages/EditorPage';
import RenderPage from './components/RenderPage';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TemplatesPage />} />
        {/* new: templateId param — use 'new' for creating a new template */}
        <Route path="/editor/:templateId" element={<EditorPage />} />
        {/* redirect any unknown path to root */}
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/render/:templateId" element={<RenderPage />} />
      </Routes>
    </BrowserRouter>
  );
}

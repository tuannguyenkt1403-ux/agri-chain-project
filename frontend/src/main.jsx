import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css'; // File chứa cấu hình Tailwind v4
import App from './App.jsx'; // Khởi chạy luồng Đăng nhập -> Dashboard

// Khởi tạo gốc (root) của ứng dụng React và render component App
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
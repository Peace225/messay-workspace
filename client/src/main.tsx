import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { UIProvider } from './context/UIContext.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { NotificationProvider } from "./context/NotificationContext.tsx";

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <UIProvider>
      <NotificationProvider>
      <App />
      </NotificationProvider>
    </UIProvider>
  </AuthProvider>
);
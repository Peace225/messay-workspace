import React, { createContext, useContext, useState } from 'react';

interface UIContextType {
  showNotification: (message: string, type: 'success' | 'error') => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notif, setNotif] = useState<{ msg: string; type: string } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotif({ msg: message, type });
    setTimeout(() => setNotif(null), 3000); // Disparaît après 3s
  };

  return (
    <UIContext.Provider value={{ showNotification }}>
      {children}
      {notif && (
        <div className={`fixed bottom-5 right-5 px-6 py-3 rounded-lg shadow-2xl text-white z-50 animate-bounce ${
          notif.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        }`}>
          {notif.msg}
        </div>
      )}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI doit être utilisé dans un UIProvider");
  return context;
};
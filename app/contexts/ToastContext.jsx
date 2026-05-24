'use client';

import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success', duration = 3000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {toasts.length > 0 && (
        <div className="toast toast-top toast-end z-[9999] p-4 gap-2 mt-16 max-w-sm w-full">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              onClick={() => removeToast(toast.id)}
              className={`alert shadow-brutal border-4 border-brutal-dark rounded-none cursor-pointer flex items-center justify-between transition-all duration-300 font-mono font-bold uppercase text-xs sm:text-sm ${
                toast.type === 'success'
                  ? 'bg-brutal-lime text-brutal-dark'
                  : toast.type === 'error'
                  ? 'bg-brutal-pink text-white border-brutal-dark'
                  : toast.type === 'warning'
                  ? 'bg-yellow-400 text-brutal-dark'
                  : 'bg-brutal-cyan text-brutal-dark'
              }`}
            >
              <span>{toast.message}</span>
              <button className="ml-4 font-black hover:text-red-500 text-lg">×</button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
export default ToastContext;

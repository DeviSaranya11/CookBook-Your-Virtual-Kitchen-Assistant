import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();
export const useToast = () => useContext(ToastContext);

let _showToast = null;
export const showToast = (msg, type) => _showToast && _showToast(msg, type);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((message, type = 'default') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);
  _showToast = show;
  return <ToastContext.Provider value={show}>{children}</ToastContext.Provider>;
};

const Toast = () => {
  const [toasts, setToasts] = useState([]);
  React.useEffect(() => {
    _showToast = (message, type = 'default') => {
      const id = Date.now();
      setToasts(t => [...t, { id, message, type }]);
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
    };
  }, []);

  const icons = { success: '✅', error: '❌', default: '🍳' };

  return (
    <div style={{ position: 'fixed', bottom: 30, right: 30, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{icons[t.type] || icons.default}</span> {t.message}
        </div>
      ))}
    </div>
  );
};

export default Toast;

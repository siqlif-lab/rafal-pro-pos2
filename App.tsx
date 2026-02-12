
import React from 'react';
import { AppProvider, useApp } from './store';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './views/Dashboard';
import POS from './views/POS';
import TableManagement from './views/TableManagement';
import Inventory from './views/Inventory';
import Accounting from './views/Accounting';
import Customers from './views/Customers';
import HR from './views/HR';
import Settings from './views/Settings';
import Login from './views/Login';
import ActiveInvoices from './views/ActiveInvoices';
import Archive from './views/Archive';

const AppContent: React.FC = () => {
  const { activeView, user, theme } = useApp();

  if (!user) {
    return <Login />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard />;
      case 'pos': return <POS />;
      case 'invoices': return <ActiveInvoices />;
      case 'archive': return <Archive />;
      case 'tables': return <TableManagement />;
      case 'inventory': return <Inventory />;
      case 'accounting': return <Accounting />;
      case 'customers': return <Customers />;
      case 'hr': return <HR />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className={`${theme === 'dark' ? 'dark' : ''}`}>
      <div className={`flex h-screen overflow-hidden font-['Cairo'] transition-colors duration-300 dark:bg-slate-950 bg-slate-50`} dir="rtl">
        <Sidebar />
        
        <div className="flex-1 flex flex-col min-w-0 bg-[#f8fafc] dark:bg-slate-950 transition-colors duration-300">
          <Header />
          
          <main className="flex-1 overflow-y-auto p-4 md:p-8 no-print custom-scrollbar dark:bg-slate-950 transition-colors duration-300">
            <div className="max-w-[1600px] mx-auto">
              {renderView()}
            </div>
          </main>
        </div>

        <style>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #e2e8f0;
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #cbd5e1;
          }
          .dark .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #334155;
          }
        `}</style>
      </div>
    </div>
  );
};

const App: React.FC = () => (
  <AppProvider>
    <AppContent />
  </AppProvider>
);

export default App;

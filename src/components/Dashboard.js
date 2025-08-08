import React, { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Home, 
  CreditCard, 
  TrendingUp, 
  Target, 
  BarChart3, 
  Search,
  Repeat,
  LogOut,
  Menu,
  X
} from 'lucide-react';

// Import dashboard components
import DashboardHome from './dashboard/DashboardHome';
import ExpenseManagement from './dashboard/ExpenseManagement';
import IncomeManagement from './dashboard/IncomeManagement';
import BudgetManagement from './dashboard/BudgetManagement';
import Reports from './dashboard/Reports';
import SearchExpenses from './dashboard/SearchExpenses';
import RecurringExpenses from './dashboard/RecurringExpenses';

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Expenses', href: '/dashboard/expenses', icon: CreditCard },
    { name: 'Income', href: '/dashboard/income', icon: TrendingUp },
    { name: 'Budgets', href: '/dashboard/budgets', icon: Target },
    { name: 'Recurring', href: '/dashboard/recurring', icon: Repeat },
    { name: 'Reports', href: '/dashboard/reports', icon: BarChart3 },
    { name: 'Search', href: '/dashboard/search', icon: Search },
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-indigo-900 to-purple-900 shadow-2xl transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:relative lg:flex lg:flex-col`}>
        
        {/* Sidebar header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-indigo-700">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-8 h-8 text-white" />
            <span className="text-xl font-bold text-white">ExpenseTracker</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-indigo-300 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-3">
          <div className="space-y-2">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href || 
                (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-white bg-opacity-20 text-white shadow-lg backdrop-blur-sm border border-white border-opacity-20'
                      : 'text-white text-opacity-80 hover:bg-white hover:bg-opacity-10 hover:text-white hover:text-opacity-100'
                  }`}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Logout button */}
        <div className="absolute bottom-6 left-3 right-3">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-300 rounded-xl hover:bg-red-500 hover:bg-opacity-20 hover:text-red-200 transition-all duration-200"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-white bg-opacity-90 backdrop-blur-md shadow-lg border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">System Online</span>
              </div>
              <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                Welcome back! 👋
              </span>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6 fade-in">
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/expenses" element={<ExpenseManagement />} />
            <Route path="/income" element={<IncomeManagement />} />
            <Route path="/budgets" element={<BudgetManagement />} />
            <Route path="/recurring" element={<RecurringExpenses />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/search" element={<SearchExpenses />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
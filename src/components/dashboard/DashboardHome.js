import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../../services/api';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Target,
  CreditCard,
  PieChart,
  Plus
} from 'lucide-react';
import { PieChart as RechartsPieChart, Cell, ResponsiveContainer, Pie, Tooltip } from 'recharts';
import toast from 'react-hot-toast';

const DashboardHome = () => {
  const [summary, setSummary] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [budgetUtilization, setBudgetUtilization] = useState([]);
  const [topCategories, setTopCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all dashboard data with individual error handling
      const results = await Promise.allSettled([
        apiService.getIncomeExpenseSummary(),
        apiService.getExpenses(),
        apiService.getBudgetUtilization(),
        apiService.getTopCategories(5)
      ]);

      // Handle summary data
      if (results[0].status === 'fulfilled') {
        setSummary(results[0].value.data);
      } else {
        console.error('Failed to fetch summary:', results[0].reason);
        setSummary({ 'total income': 0, total_expense: 0, balance: 0 });
      }

      // Handle expenses data
      if (results[1].status === 'fulfilled') {
        const expensesData = Array.isArray(results[1].value.data) ? results[1].value.data : [];
        setRecentExpenses(expensesData.slice(0, 5));
      } else {
        console.error('Failed to fetch expenses:', results[1].reason);
        setRecentExpenses([]);
      }

      // Handle budget data
      if (results[2].status === 'fulfilled') {
        const budgetData = Array.isArray(results[2].value.data) ? results[2].value.data : [];
        setBudgetUtilization(budgetData);
      } else {
        console.error('Failed to fetch budget utilization:', results[2].reason);
        setBudgetUtilization([]);
      }

      // Handle top categories data
      if (results[3].status === 'fulfilled') {
        const categoriesData = Array.isArray(results[3].value.data) ? results[3].value.data : [];
        setTopCategories(categoriesData);
      } else {
        console.error('Failed to fetch top categories:', results[3].reason);
        setTopCategories([]);
      }

    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard error:', error);
      // Set default values
      setSummary({ 'total income': 0, total_expense: 0, balance: 0 });
      setRecentExpenses([]);
      setBudgetUtilization([]);
      setTopCategories([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Overview of your financial activity</p>
        </div>
        <div className="flex space-x-3">
          <Link to="/dashboard/expenses" className="btn btn-primary">
            <Plus className="w-4 h-4" />
            Add Expense
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-green-50 to-emerald-100 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-green-700 uppercase tracking-wide">Total Income</p>
              <p className="text-3xl font-bold text-green-800 mt-2">
                {formatCurrency(summary?.['total income'])}
              </p>
              <p className="text-xs text-green-600 mt-1">↗ This month</p>
            </div>
            <div className="p-4 bg-green-500 bg-opacity-20 rounded-2xl">
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-red-50 to-rose-100 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-red-700 uppercase tracking-wide">Total Expenses</p>
              <p className="text-3xl font-bold text-red-800 mt-2">
                {formatCurrency(summary?.total_expense)}
              </p>
              <p className="text-xs text-red-600 mt-1">↘ This month</p>
            </div>
            <div className="p-4 bg-red-500 bg-opacity-20 rounded-2xl">
              <TrendingDown className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>

        <div className={`card border-l-4 ${
          summary?.balance >= 0 
            ? 'bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-500' 
            : 'bg-gradient-to-br from-orange-50 to-red-100 border-orange-500'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-semibold uppercase tracking-wide ${
                summary?.balance >= 0 ? 'text-blue-700' : 'text-orange-700'
              }`}>Net Balance</p>
              <p className={`text-3xl font-bold mt-2 ${
                summary?.balance >= 0 ? 'text-blue-800' : 'text-orange-800'
              }`}>
                {formatCurrency(summary?.balance)}
              </p>
              <p className={`text-xs mt-1 ${
                summary?.balance >= 0 ? 'text-blue-600' : 'text-orange-600'
              }`}>
                {summary?.balance >= 0 ? '✓ Positive' : '⚠ Negative'}
              </p>
            </div>
            <div className={`p-4 rounded-2xl ${
              summary?.balance >= 0 
                ? 'bg-blue-500 bg-opacity-20' 
                : 'bg-orange-500 bg-opacity-20'
            }`}>
              <DollarSign className={`w-8 h-8 ${
                summary?.balance >= 0 ? 'text-blue-600' : 'text-orange-600'
              }`} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Expenses */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Expenses</h3>
            <Link to="/dashboard/expenses" className="text-blue-600 hover:text-blue-700 text-sm">
              View All
            </Link>
          </div>
          
          {recentExpenses.length > 0 ? (
            <div className="space-y-3">
              {recentExpenses.map((expense) => (
                <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <CreditCard className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {expense.desc || 'No description'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDate(expense.date)}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-red-600">
                    -{formatCurrency(expense.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <CreditCard className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No expenses yet</p>
              <Link to="/dashboard/expenses" className="text-blue-600 hover:text-blue-700 text-sm">
                Add your first expense
              </Link>
            </div>
          )}
        </div>

        {/* Top Categories Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Spending Categories</h3>
          
          {topCategories.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={topCategories.map((cat, index) => ({
                      name: `Category ${cat.category_id}`,
                      value: cat.amount,
                      color: COLORS[index % COLORS.length]
                    }))}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                  >
                    {topCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <PieChart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No category data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Budget Utilization */}
      {budgetUtilization.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Budget Utilization</h3>
            <Link to="/dashboard/budgets" className="text-blue-600 hover:text-blue-700 text-sm">
              Manage Budgets
            </Link>
          </div>
          
          <div className="space-y-4">
            {budgetUtilization.slice(0, 3).map((budget) => {
              const percentage = (budget.amount_spent / budget.amount_allocated) * 100;
              const isOverBudget = percentage > 100;
              
              return (
                <div key={budget.budget_id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Budget #{budget.budget_id}
                    </span>
                    <span className={`text-sm font-medium ${
                      isOverBudget ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {formatCurrency(budget.amount_spent)} / {formatCurrency(budget.amount_allocated)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        isOverBudget ? 'bg-red-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{percentage.toFixed(1)}% used</span>
                    <span>{formatCurrency(budget.remaining)} remaining</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card bg-gradient-to-r from-indigo-50 to-purple-50">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/dashboard/expenses" className="group flex flex-col items-center p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-blue-100 hover:border-blue-300">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl mb-3 group-hover:scale-110 transition-transform">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-700 group-hover:text-blue-700">Add Expense</span>
          </Link>
          
          <Link to="/dashboard/income" className="group flex flex-col items-center p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-green-100 hover:border-green-300">
            <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl mb-3 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-700 group-hover:text-green-700">Add Income</span>
          </Link>
          
          <Link to="/dashboard/budgets" className="group flex flex-col items-center p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-purple-100 hover:border-purple-300">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl mb-3 group-hover:scale-110 transition-transform">
              <Target className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-700 group-hover:text-purple-700">Set Budget</span>
          </Link>
          
          <Link to="/dashboard/reports" className="group flex flex-col items-center p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-orange-100 hover:border-orange-300">
            <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl mb-3 group-hover:scale-110 transition-transform">
              <PieChart className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-700 group-hover:text-orange-700">View Reports</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
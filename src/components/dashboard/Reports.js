import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { BarChart3, PieChart, Calendar, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, PieChart as RechartsPieChart, Cell, Pie, Tooltip } from 'recharts';
import toast from 'react-hot-toast';

const Reports = () => {
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [weeklyReport, setWeeklyReport] = useState(null);
  const [categoryAnalysis, setCategoryAnalysis] = useState([]);
  const [averages, setAverages] = useState(null);
  const [topCategories, setTopCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    week: getWeekNumber(new Date()),
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      
      const [monthlyRes, weeklyRes, categoryRes, averagesRes, topCategoriesRes] = await Promise.all([
        apiService.getMonthlyReport(filters.year, filters.month),
        apiService.getWeeklyReport(filters.year, filters.week),
        apiService.getCategoryAnalysis(filters.startDate, filters.endDate),
        apiService.getAverages(filters.startDate, filters.endDate),
        apiService.getTopCategories(7)
      ]);

      setMonthlyReport(monthlyRes.data);
      setWeeklyReport(weeklyRes.data);
      setCategoryAnalysis(categoryRes.data);
      setAverages(averagesRes.data);
      setTopCategories(topCategoriesRes.data);
    } catch (error) {
      toast.error('Failed to load reports');
      console.error('Reports error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    fetchReports();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Financial Reports</h1>
          <p className="text-gray-600 mt-1">Analyze your spending patterns and trends</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Report Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="form-group">
            <label className="form-label">Year</label>
            <input
              type="number"
              value={filters.year}
              onChange={(e) => handleFilterChange('year', parseInt(e.target.value))}
              className="form-input"
              min="2020"
              max="2030"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Month</label>
            <select
              value={filters.month}
              onChange={(e) => handleFilterChange('month', parseInt(e.target.value))}
              className="form-select"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(0, i).toLocaleString('en', { month: 'long' })}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Week</label>
            <input
              type="number"
              value={filters.week}
              onChange={(e) => handleFilterChange('week', parseInt(e.target.value))}
              className="form-input"
              min="1"
              max="53"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="form-input"
            />
          </div>
        </div>
        
        <button onClick={applyFilters} className="btn btn-primary mt-4">
          Apply Filters
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Income</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(monthlyReport?.income)}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Expenses</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(monthlyReport?.expense)}
              </p>
            </div>
            <BarChart3 className="w-8 h-8 text-red-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Savings</p>
              <p className={`text-2xl font-bold ${
                monthlyReport?.savings >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(monthlyReport?.savings)}
              </p>
            </div>
            <PieChart className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Daily Average</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(averages?.daily_average)}
              </p>
            </div>
            <Calendar className="w-8 h-8 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Categories Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Top Spending Categories</h3>
          {topCategories.length > 0 ? (
            <div className="h-80">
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
                    outerRadius={100}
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

        {/* Category Analysis */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Category Breakdown</h3>
          {categoryAnalysis.length > 0 ? (
            <div className="space-y-4">
              {categoryAnalysis.map((category, index) => (
                <div key={category.category_id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Category {category.category_id}
                    </span>
                    <span className="text-sm font-medium text-gray-600">
                      {formatCurrency(category.amount)} ({category.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{ 
                        width: `${category.percentage}%`,
                        backgroundColor: COLORS[index % COLORS.length]
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No category analysis available</p>
            </div>
          )}
        </div>
      </div>

      {/* Spending Averages */}
      {averages && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Spending Averages</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-600 mb-2">Daily Average</p>
              <p className="text-2xl font-bold text-blue-700">
                {formatCurrency(averages.daily_average)}
              </p>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm font-medium text-green-600 mb-2">Weekly Average</p>
              <p className="text-2xl font-bold text-green-700">
                {formatCurrency(averages.weekly_average)}
              </p>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-sm font-medium text-purple-600 mb-2">Monthly Average</p>
              <p className="text-2xl font-bold text-purple-700">
                {formatCurrency(averages.monthly_average)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Period Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Monthly Report</h3>
          {monthlyReport ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-green-700">Income</span>
                <span className="font-bold text-green-700">
                  {formatCurrency(monthlyReport.income)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <span className="font-medium text-red-700">Expenses</span>
                <span className="font-bold text-red-700">
                  {formatCurrency(monthlyReport.expense)}
                </span>
              </div>
              <div className={`flex justify-between items-center p-3 rounded-lg ${
                monthlyReport.savings >= 0 ? 'bg-blue-50' : 'bg-red-50'
              }`}>
                <span className={`font-medium ${
                  monthlyReport.savings >= 0 ? 'text-blue-700' : 'text-red-700'
                }`}>
                  Savings
                </span>
                <span className={`font-bold ${
                  monthlyReport.savings >= 0 ? 'text-blue-700' : 'text-red-700'
                }`}>
                  {formatCurrency(monthlyReport.savings)}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No monthly data available</p>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Weekly Report</h3>
          {weeklyReport ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-green-700">Income</span>
                <span className="font-bold text-green-700">
                  {formatCurrency(weeklyReport.income)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <span className="font-medium text-red-700">Expenses</span>
                <span className="font-bold text-red-700">
                  {formatCurrency(weeklyReport.expense)}
                </span>
              </div>
              <div className={`flex justify-between items-center p-3 rounded-lg ${
                weeklyReport.savings >= 0 ? 'bg-blue-50' : 'bg-red-50'
              }`}>
                <span className={`font-medium ${
                  weeklyReport.savings >= 0 ? 'text-blue-700' : 'text-red-700'
                }`}>
                  Savings
                </span>
                <span className={`font-bold ${
                  weeklyReport.savings >= 0 ? 'text-blue-700' : 'text-red-700'
                }`}>
                  {formatCurrency(weeklyReport.savings)}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No weekly data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
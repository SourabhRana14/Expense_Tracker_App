import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { Search, Filter, Calendar, CreditCard, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const SearchExpenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(true);

  const [filters, setFilters] = useState({
    desc: '',
    category_ids: [],
    start_date: '',
    end_date: '',
    min_amount: '',
    max_amount: '',
    payment_methods: []
  });

  const paymentMethods = [
    { value: 'cash', label: 'Cash' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'digital_wallet', label: 'Digital Wallet' },
    { value: 'bank_transfer', label: 'Bank Transfer' }
  ];

  useEffect(() => {
    fetchCategories();
    // Load all expenses initially
    searchExpenses();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await apiService.getCategories();
      setCategories(response.data);
    } catch (error) {
      toast.error('Failed to load categories');
    }
  };

  const searchExpenses = async () => {
    try {
      setLoading(true);
      
      // Clean up filters - remove empty values
      const cleanFilters = {};
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          if (Array.isArray(value) && value.length > 0) {
            cleanFilters[key] = value;
          } else if (!Array.isArray(value)) {
            cleanFilters[key] = value;
          }
        }
      });

      const response = await apiService.searchExpenses(cleanFilters);
      setExpenses(response.data);
    } catch (error) {
      toast.error('Failed to search expenses');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleMultiSelectChange = (key, value, checked) => {
    setFilters(prev => ({
      ...prev,
      [key]: checked 
        ? [...prev[key], value]
        : prev[key].filter(item => item !== value)
    }));
  };

  const clearFilters = () => {
    setFilters({
      desc: '',
      category_ids: [],
      start_date: '',
      end_date: '',
      min_amount: '',
      max_amount: '',
      payment_methods: []
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : 'Uncategorized';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Search Expenses</h1>
          <p className="text-gray-600 mt-1">Find and filter your expenses</p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn btn-secondary"
        >
          <Filter className="w-4 h-4" />
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {/* Search Filters */}
      {showFilters && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Search Filters</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {/* Description Search */}
            <div className="form-group">
              <label className="form-label">Description</label>
              <input
                type="text"
                value={filters.desc}
                onChange={(e) => handleFilterChange('desc', e.target.value)}
                className="form-input"
                placeholder="Search by description..."
              />
            </div>

            {/* Date Range */}
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                value={filters.start_date}
                onChange={(e) => handleFilterChange('start_date', e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Date</label>
              <input
                type="date"
                value={filters.end_date}
                onChange={(e) => handleFilterChange('end_date', e.target.value)}
                className="form-input"
              />
            </div>

            {/* Amount Range */}
            <div className="form-group">
              <label className="form-label">Min Amount</label>
              <input
                type="number"
                step="0.01"
                value={filters.min_amount}
                onChange={(e) => handleFilterChange('min_amount', e.target.value)}
                className="form-input"
                placeholder="Minimum amount"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Max Amount</label>
              <input
                type="number"
                step="0.01"
                value={filters.max_amount}
                onChange={(e) => handleFilterChange('max_amount', e.target.value)}
                className="form-input"
                placeholder="Maximum amount"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="form-group mb-4">
            <label className="form-label">Categories</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {categories.map(category => (
                <label key={category.id} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.category_ids.includes(category.id)}
                    onChange={(e) => handleMultiSelectChange('category_ids', category.id, e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">{category.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Payment Methods */}
          <div className="form-group mb-6">
            <label className="form-label">Payment Methods</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {paymentMethods.map(method => (
                <label key={method.value} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.payment_methods.includes(method.value)}
                    onChange={(e) => handleMultiSelectChange('payment_methods', method.value, e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">{method.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={searchExpenses}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? (
                <div className="spinner w-4 h-4"></div>
              ) : (
                <Search className="w-4 h-4" />
              )}
              Search
            </button>
            <button
              onClick={clearFilters}
              className="btn btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* Search Results */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            Search Results ({expenses.length} expenses found)
          </h3>
          {expenses.length > 0 && (
            <div className="text-sm text-gray-600">
              Total: {formatCurrency(expenses.reduce((sum, exp) => sum + exp.amount, 0))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : expenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Description</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Payment Method</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Amount</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                        {formatDate(expense.date)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="max-w-xs truncate">
                        {expense.desc || 'No description'}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {getCategoryName(expense.category)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <CreditCard className="w-4 h-4 text-gray-400 mr-2" />
                        <span className="text-sm">
                          {paymentMethods.find(m => m.value === expense.payment_method)?.label}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end">
                        <DollarSign className="w-4 h-4 text-red-400 mr-1" />
                        <span className="font-semibold text-red-600">
                          {formatCurrency(expense.amount)}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Search className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search filters or add some expenses first.
            </p>
            <button
              onClick={() => clearFilters()}
              className="text-blue-600 hover:text-blue-700"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Quick Filter Chips */}
      {(filters.desc || filters.category_ids.length > 0 || filters.payment_methods.length > 0 || 
        filters.start_date || filters.end_date || filters.min_amount || filters.max_amount) && (
        <div className="card">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Active Filters:</h4>
          <div className="flex flex-wrap gap-2">
            {filters.desc && (
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                Description: "{filters.desc}"
              </span>
            )}
            {filters.category_ids.map(catId => {
              const category = categories.find(cat => cat.id === catId);
              return category ? (
                <span key={catId} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                  Category: {category.name}
                </span>
              ) : null;
            })}
            {filters.payment_methods.map(method => (
              <span key={method} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                Payment: {paymentMethods.find(m => m.value === method)?.label}
              </span>
            ))}
            {filters.start_date && (
              <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                From: {formatDate(filters.start_date)}
              </span>
            )}
            {filters.end_date && (
              <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                To: {formatDate(filters.end_date)}
              </span>
            )}
            {filters.min_amount && (
              <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                Min: {formatCurrency(filters.min_amount)}
              </span>
            )}
            {filters.max_amount && (
              <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                Max: {formatCurrency(filters.max_amount)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchExpenses;
import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { Plus, TrendingUp, Calendar, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const IncomeManagement = () => {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [summary, setSummary] = useState(null);

  const [incomeForm, setIncomeForm] = useState({
    amount: '',
    source: '',
    date: new Date().toISOString().split('T')[0],
    category: 'salary',
    frequency: 'monthly',
    recurring: false
  });

  const incomeCategories = [
    { value: 'salary', label: 'Salary' },
    { value: 'freelance', label: 'Freelance' },
    { value: 'Investment', label: 'Investment' },
    { value: 'Business', label: 'Business' },
    { value: 'Gift,', label: 'Gift' },
    { value: 'other', label: 'Other' }
  ];

  const frequencies = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [incomesRes, summaryRes] = await Promise.all([
        apiService.getIncomes(),
        apiService.getIncomeExpenseSummary()
      ]);
      setIncomes(incomesRes.data);
      setSummary(summaryRes.data);
    } catch (error) {
      toast.error('Failed to load income data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const incomeData = {
        ...incomeForm,
        amount: parseFloat(incomeForm.amount),
        date: new Date(incomeForm.date).toISOString()
      };

      await apiService.createIncome(incomeData);
      toast.success('Income added successfully');
      
      setShowForm(false);
      setIncomeForm({
        amount: '',
        source: '',
        date: new Date().toISOString().split('T')[0],
        category: 'salary',
        frequency: 'monthly',
        recurring: false
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to add income');
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Income Management</h1>
          <p className="text-gray-600 mt-1">Track and manage your income sources</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add Income
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Income</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(summary?.['total income'])}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(summary?.total_expense)}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <DollarSign className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Net Balance</p>
              <p className={`text-2xl font-bold ${
                summary?.balance >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(summary?.balance)}
              </p>
            </div>
            <div className={`p-3 rounded-full ${
              summary?.balance >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <DollarSign className={`w-6 h-6 ${
                summary?.balance >= 0 ? 'text-green-600' : 'text-red-600'
              }`} />
            </div>
          </div>
        </div>
      </div>

      {/* Add Income Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Add New Income</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Amount</label>
              <input
                type="number"
                step="0.01"
                value={incomeForm.amount}
                onChange={(e) => setIncomeForm({...incomeForm, amount: e.target.value})}
                className="form-input"
                placeholder="Enter amount"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Source</label>
              <input
                type="text"
                value={incomeForm.source}
                onChange={(e) => setIncomeForm({...incomeForm, source: e.target.value})}
                className="form-input"
                placeholder="Enter income source"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                value={incomeForm.date}
                onChange={(e) => setIncomeForm({...incomeForm, date: e.target.value})}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                value={incomeForm.category}
                onChange={(e) => setIncomeForm({...incomeForm, category: e.target.value})}
                className="form-select"
                required
              >
                {incomeCategories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Frequency</label>
              <select
                value={incomeForm.frequency}
                onChange={(e) => setIncomeForm({...incomeForm, frequency: e.target.value})}
                className="form-select"
                required
              >
                {frequencies.map(freq => (
                  <option key={freq.value} value={freq.value}>
                    {freq.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={incomeForm.recurring}
                  onChange={(e) => setIncomeForm({...incomeForm, recurring: e.target.checked})}
                  className="mr-2"
                />
                <span className="form-label mb-0">Recurring Income</span>
              </label>
            </div>

            <div className="md:col-span-2 flex space-x-3">
              <button type="submit" className="btn btn-primary">
                Add Income
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setIncomeForm({
                    amount: '',
                    source: '',
                    date: new Date().toISOString().split('T')[0],
                    category: 'salary',
                    frequency: 'monthly',
                    recurring: false
                  });
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Income List */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Income History</h3>
        
        {incomes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Source</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Frequency</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Recurring</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Amount</th>
                </tr>
              </thead>
              <tbody>
                {incomes.map((income) => (
                  <tr key={income.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                        {formatDate(income.date)}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium">
                      {income.source}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                        {incomeCategories.find(cat => cat.value === income.category)?.label || income.category}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {frequencies.find(freq => freq.value === income.frequency)?.label || income.frequency}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {income.recurring ? (
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                          Yes
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
                          No
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-green-600">
                      {formatCurrency(income.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No income records found</p>
            <button
              onClick={() => setShowForm(true)}
              className="text-blue-600 hover:text-blue-700 text-sm mt-2"
            >
              Add your first income
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default IncomeManagement;
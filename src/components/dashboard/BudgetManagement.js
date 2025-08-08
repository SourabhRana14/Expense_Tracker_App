import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { Plus, Target, TrendingUp, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const BudgetManagement = () => {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budgetUtilization, setBudgetUtilization] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [budgetForm, setBudgetForm] = useState({
    amount: '',
    frequency: 'monthly',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    category_id: ''
  });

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
      const [budgetsRes, categoriesRes, utilizationRes] = await Promise.all([
        apiService.getBudgets(),
        apiService.getCategories(),
        apiService.getBudgetUtilization()
      ]);
      setBudgets(budgetsRes.data);
      setCategories(categoriesRes.data);
      setBudgetUtilization(utilizationRes.data);
    } catch (error) {
      toast.error('Failed to load budget data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const budgetData = {
        ...budgetForm,
        amount: parseFloat(budgetForm.amount),
        start_date: new Date(budgetForm.start_date).toISOString(),
        end_date: budgetForm.end_date ? new Date(budgetForm.end_date).toISOString() : null,
        category_id: budgetForm.category_id ? parseInt(budgetForm.category_id) : null
      };

      await apiService.createBudget(budgetData);
      toast.success('Budget created successfully');
      
      setShowForm(false);
      setBudgetForm({
        amount: '',
        frequency: 'monthly',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        category_id: ''
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to create budget');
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

  const getCategoryName = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : 'All Categories';
  };

  const getBudgetStatus = (spent, allocated) => {
    const percentage = (spent / allocated) * 100;
    if (percentage >= 100) return { status: 'over', color: 'red' };
    if (percentage >= 80) return { status: 'warning', color: 'yellow' };
    return { status: 'good', color: 'green' };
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
          <h1 className="text-3xl font-bold text-gray-900">Budget Management</h1>
          <p className="text-gray-600 mt-1">Set and track your spending budgets</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary"
        >
          <Plus className="w-4 h-4" />
          Create Budget
        </button>
      </div>

      {/* Budget Overview Cards */}
      {budgetUtilization.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {budgetUtilization.slice(0, 3).map((budget) => {
            const percentage = (budget.amount_spent / budget.amount_allocated) * 100;
            const status = getBudgetStatus(budget.amount_spent, budget.amount_allocated);
            
            return (
              <div key={budget.budget_id} className="card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {getCategoryName(budget.category_id)}
                    </p>
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(budget.amount_allocated)}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${
                    status.color === 'red' ? 'bg-red-100' : 
                    status.color === 'yellow' ? 'bg-yellow-100' : 'bg-green-100'
                  }`}>
                    {status.status === 'over' ? (
                      <AlertTriangle className={`w-6 h-6 text-red-600`} />
                    ) : (
                      <Target className={`w-6 h-6 ${
                        status.color === 'yellow' ? 'text-yellow-600' : 'text-green-600'
                      }`} />
                    )}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Spent: {formatCurrency(budget.amount_spent)}</span>
                    <span>{percentage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        status.color === 'red' ? 'bg-red-500' : 
                        status.color === 'yellow' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                  <div className="text-sm text-gray-600">
                    Remaining: {formatCurrency(budget.remaining)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Budget Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Create New Budget</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Budget Amount</label>
              <input
                type="number"
                step="0.01"
                value={budgetForm.amount}
                onChange={(e) => setBudgetForm({...budgetForm, amount: e.target.value})}
                className="form-input"
                placeholder="Enter budget amount"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Frequency</label>
              <select
                value={budgetForm.frequency}
                onChange={(e) => setBudgetForm({...budgetForm, frequency: e.target.value})}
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
              <label className="form-label">Start Date</label>
              <input
                type="date"
                value={budgetForm.start_date}
                onChange={(e) => setBudgetForm({...budgetForm, start_date: e.target.value})}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Date (Optional)</label>
              <input
                type="date"
                value={budgetForm.end_date}
                onChange={(e) => setBudgetForm({...budgetForm, end_date: e.target.value})}
                className="form-input"
              />
            </div>

            <div className="form-group md:col-span-2">
              <label className="form-label">Category (Optional)</label>
              <select
                value={budgetForm.category_id}
                onChange={(e) => setBudgetForm({...budgetForm, category_id: e.target.value})}
                className="form-select"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex space-x-3">
              <button type="submit" className="btn btn-primary">
                Create Budget
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setBudgetForm({
                    amount: '',
                    frequency: 'monthly',
                    start_date: new Date().toISOString().split('T')[0],
                    end_date: '',
                    category_id: ''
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

      {/* Budget Utilization Details */}
      {budgetUtilization.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Budget Utilization Details</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Frequency</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Allocated</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Spent</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Remaining</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {budgetUtilization.map((budget) => {
                  const percentage = (budget.amount_spent / budget.amount_allocated) * 100;
                  const status = getBudgetStatus(budget.amount_spent, budget.amount_allocated);
                  
                  return (
                    <tr key={budget.budget_id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                          {getCategoryName(budget.category_id)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
                          {budget.frequency}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold">
                        {formatCurrency(budget.amount_allocated)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-red-600">
                        {formatCurrency(budget.amount_spent)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-green-600">
                        {formatCurrency(budget.remaining)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          status.color === 'red' ? 'bg-red-100 text-red-800' :
                          status.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {percentage.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Budgets List */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">All Budgets</h3>
        
        {budgets.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Frequency</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Start Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">End Date</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Amount</th>
                </tr>
              </thead>
              <tbody>
                {budgets.map((budget) => (
                  <tr key={budget.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {getCategoryName(budget.category_id)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
                        {budget.frequency}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {formatDate(budget.start_date)}
                    </td>
                    <td className="py-3 px-4">
                      {budget.end_date ? formatDate(budget.end_date) : 'Ongoing'}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-blue-600">
                      {formatCurrency(budget.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Target className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No budgets created yet</p>
            <button
              onClick={() => setShowForm(true)}
              className="text-blue-600 hover:text-blue-700 text-sm mt-2"
            >
              Create your first budget
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetManagement;
import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { Plus, Repeat, Calendar, Trash2, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const RecurringExpenses = () => {
  const [recurringExpenses, setRecurringExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [recurringForm, setRecurringForm] = useState({
    amount: '',
    description: '',
    category: '',
    start_date: new Date().toISOString().split('T')[0],
    frequency: 'monthly',
    payment_method: 'cash',
    next_due_date: new Date().toISOString().split('T')[0]
  });

  const frequencies = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' }
  ];

  const paymentMethods = [
    { value: 'cash', label: 'Cash' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'digital_wallet', label: 'Digital Wallet' },
    { value: 'bank_transfer', label: 'Bank Transfer' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [recurringRes, categoriesRes] = await Promise.all([
        apiService.getRecurringExpenses(),
        apiService.getCategories()
      ]);
      setRecurringExpenses(recurringRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      toast.error('Failed to load recurring expenses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const recurringData = {
        ...recurringForm,
        amount: parseFloat(recurringForm.amount),
        start_date: new Date(recurringForm.start_date).toISOString(),
        next_due_date: new Date(recurringForm.next_due_date).toISOString(),
        category: recurringForm.category ? parseInt(recurringForm.category) : null
      };

      await apiService.createRecurringExpense(recurringData);
      toast.success('Recurring expense created successfully');
      
      setShowForm(false);
      setRecurringForm({
        amount: '',
        description: '',
        category: '',
        start_date: new Date().toISOString().split('T')[0],
        frequency: 'monthly',
        payment_method: 'cash',
        next_due_date: new Date().toISOString().split('T')[0]
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to create recurring expense');
    }
  };

  const handleDelete = async (recurringId) => {
    if (window.confirm('Are you sure you want to delete this recurring expense?')) {
      try {
        await apiService.deleteRecurringExpense(recurringId);
        toast.success('Recurring expense deleted successfully');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete recurring expense');
      }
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
    return category ? category.name : 'Uncategorized';
  };

  const getNextDueStatus = (nextDueDate) => {
    const today = new Date();
    const dueDate = new Date(nextDueDate);
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { status: 'overdue', color: 'red', text: `${Math.abs(diffDays)} days overdue` };
    } else if (diffDays === 0) {
      return { status: 'due', color: 'orange', text: 'Due today' };
    } else if (diffDays <= 7) {
      return { status: 'upcoming', color: 'yellow', text: `Due in ${diffDays} days` };
    } else {
      return { status: 'future', color: 'green', text: `Due in ${diffDays} days` };
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Recurring Expenses</h1>
          <p className="text-gray-600 mt-1">Manage your recurring payments and subscriptions</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add Recurring Expense
        </button>
      </div>

      {/* Summary Cards */}
      {recurringExpenses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Recurring</p>
                <p className="text-2xl font-bold text-blue-600">
                  {recurringExpenses.length}
                </p>
              </div>
              <Repeat className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Total</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(
                    recurringExpenses
                      .filter(exp => exp.frequency === 'monthly')
                      .reduce((sum, exp) => sum + exp.amount, 0)
                  )}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-red-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Due This Week</p>
                <p className="text-2xl font-bold text-orange-600">
                  {recurringExpenses.filter(exp => {
                    const status = getNextDueStatus(exp.next_due_date);
                    return status.status === 'due' || status.status === 'upcoming';
                  }).length}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overdue</p>
                <p className="text-2xl font-bold text-red-600">
                  {recurringExpenses.filter(exp => {
                    const status = getNextDueStatus(exp.next_due_date);
                    return status.status === 'overdue';
                  }).length}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>
      )}

      {/* Add Recurring Expense Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Add New Recurring Expense</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Amount</label>
              <input
                type="number"
                step="0.01"
                value={recurringForm.amount}
                onChange={(e) => setRecurringForm({...recurringForm, amount: e.target.value})}
                className="form-input"
                placeholder="Enter amount"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <input
                type="text"
                value={recurringForm.description}
                onChange={(e) => setRecurringForm({...recurringForm, description: e.target.value})}
                className="form-input"
                placeholder="Enter description"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                value={recurringForm.category}
                onChange={(e) => setRecurringForm({...recurringForm, category: e.target.value})}
                className="form-select"
              >
                <option value="">Select category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Frequency</label>
              <select
                value={recurringForm.frequency}
                onChange={(e) => setRecurringForm({...recurringForm, frequency: e.target.value})}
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
                value={recurringForm.start_date}
                onChange={(e) => setRecurringForm({...recurringForm, start_date: e.target.value})}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Next Due Date</label>
              <input
                type="date"
                value={recurringForm.next_due_date}
                onChange={(e) => setRecurringForm({...recurringForm, next_due_date: e.target.value})}
                className="form-input"
                required
              />
            </div>

            <div className="form-group md:col-span-2">
              <label className="form-label">Payment Method</label>
              <select
                value={recurringForm.payment_method}
                onChange={(e) => setRecurringForm({...recurringForm, payment_method: e.target.value})}
                className="form-select"
                required
              >
                {paymentMethods.map(method => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex space-x-3">
              <button type="submit" className="btn btn-primary">
                Add Recurring Expense
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setRecurringForm({
                    amount: '',
                    description: '',
                    category: '',
                    start_date: new Date().toISOString().split('T')[0],
                    frequency: 'monthly',
                    payment_method: 'cash',
                    next_due_date: new Date().toISOString().split('T')[0]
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

      {/* Recurring Expenses List */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Your Recurring Expenses</h3>
        
        {recurringExpenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Description</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Frequency</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Payment Method</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Next Due</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Amount</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recurringExpenses.map((expense) => {
                  const dueStatus = getNextDueStatus(expense.next_due_date);
                  
                  return (
                    <tr key={expense.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <Repeat className="w-4 h-4 text-blue-500 mr-2" />
                          <div>
                            <p className="font-medium">
                              {expense.description || 'No description'}
                            </p>
                            <p className="text-sm text-gray-500">
                              Started: {formatDate(expense.start_date)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                          {getCategoryName(expense.category)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                          {frequencies.find(f => f.value === expense.frequency)?.label || expense.frequency}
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
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-sm font-medium">
                            {formatDate(expense.next_due_date)}
                          </p>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            dueStatus.color === 'red' ? 'bg-red-100 text-red-800' :
                            dueStatus.color === 'orange' ? 'bg-orange-100 text-orange-800' :
                            dueStatus.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {dueStatus.text}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-red-600">
                        {formatCurrency(expense.amount)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center">
                          <button
                            onClick={() => handleDelete(expense.id)}
                            className="p-1 text-red-600 hover:bg-red-100 rounded"
                            title="Delete recurring expense"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Repeat className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No recurring expenses found</p>
            <button
              onClick={() => setShowForm(true)}
              className="text-blue-600 hover:text-blue-700 text-sm mt-2"
            >
              Add your first recurring expense
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecurringExpenses;
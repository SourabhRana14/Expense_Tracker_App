import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { Plus, Edit, Trash2, CreditCard, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const ExpenseManagement = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  const [expenseForm, setExpenseForm] = useState({
    amount: '',
    desc: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    payment_method: 'cash'
  });

  const [categoryForm, setCategoryForm] = useState({
    name: ''
  });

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
      const [expensesRes, categoriesRes] = await Promise.all([
        apiService.getExpenses(),
        apiService.getCategories()
      ]);
      setExpenses(expensesRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const expenseData = {
        ...expenseForm,
        amount: parseFloat(expenseForm.amount),
        date: new Date(expenseForm.date).toISOString(),
        category: expenseForm.category ? parseInt(expenseForm.category) : null
      };

      if (editingExpense) {
        await apiService.updateExpense(editingExpense.id, expenseData);
        toast.success('Expense updated successfully');
      } else {
        await apiService.createExpense(expenseData);
        toast.success('Expense added successfully');
      }

      setShowForm(false);
      setEditingExpense(null);
      setExpenseForm({
        amount: '',
        desc: '',
        date: new Date().toISOString().split('T')[0],
        category: '',
        payment_method: 'cash'
      });
      fetchData();
    } catch (error) {
      toast.error('Failed to save expense');
    }
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    
    try {
      await apiService.createCategory(categoryForm);
      toast.success('Category added successfully');
      setShowCategoryForm(false);
      setCategoryForm({ name: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to add category');
    }
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setExpenseForm({
      amount: expense.amount.toString(),
      desc: expense.desc || '',
      date: new Date(expense.date).toISOString().split('T')[0],
      category: expense.category?.toString() || '',
      payment_method: expense.payment_method
    });
    setShowForm(true);
  };

  const handleDelete = async (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await apiService.deleteExpense(expenseId);
        toast.success('Expense deleted successfully');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete expense');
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
          <h1 className="text-3xl font-bold text-gray-900">Expense Management</h1>
          <p className="text-gray-600 mt-1">Track and manage your expenses</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowCategoryForm(true)}
            className="btn btn-secondary"
          >
            Add Category
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="btn btn-primary"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Add/Edit Expense Form */}
      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            {editingExpense ? 'Edit Expense' : 'Add New Expense'}
          </h3>
          <form onSubmit={handleExpenseSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Amount</label>
              <input
                type="number"
                step="0.01"
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({...expenseForm, amount: e.target.value})}
                className="form-input"
                placeholder="Enter amount"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                value={expenseForm.date}
                onChange={(e) => setExpenseForm({...expenseForm, date: e.target.value})}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <input
                type="text"
                value={expenseForm.desc}
                onChange={(e) => setExpenseForm({...expenseForm, desc: e.target.value})}
                className="form-input"
                placeholder="Enter description"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({...expenseForm, category: e.target.value})}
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

            <div className="form-group md:col-span-2">
              <label className="form-label">Payment Method</label>
              <select
                value={expenseForm.payment_method}
                onChange={(e) => setExpenseForm({...expenseForm, payment_method: e.target.value})}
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
                {editingExpense ? 'Update Expense' : 'Add Expense'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingExpense(null);
                  setExpenseForm({
                    amount: '',
                    desc: '',
                    date: new Date().toISOString().split('T')[0],
                    category: '',
                    payment_method: 'cash'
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

      {/* Add Category Form */}
      {showCategoryForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Add New Category</h3>
          <form onSubmit={handleCategorySubmit} className="flex space-x-3">
            <div className="flex-1">
              <input
                type="text"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({name: e.target.value})}
                className="form-input"
                placeholder="Enter category name"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Add Category
            </button>
            <button
              type="button"
              onClick={() => {
                setShowCategoryForm(false);
                setCategoryForm({name: ''});
              }}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Expenses List */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Expenses</h3>
        
        {expenses.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Description</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Payment Method</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Amount</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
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
                      {expense.desc || 'No description'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {getCategoryName(expense.category)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <CreditCard className="w-4 h-4 text-gray-400 mr-2" />
                        {paymentMethods.find(m => m.value === expense.payment_method)?.label}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-red-600">
                      {formatCurrency(expense.amount)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center space-x-2">
                        <button
                          onClick={() => handleEdit(expense)}
                          className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="p-1 text-red-600 hover:bg-red-100 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <CreditCard className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No expenses found</p>
            <button
              onClick={() => setShowForm(true)}
              className="text-blue-600 hover:text-blue-700 text-sm mt-2"
            >
              Add your first expense
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseManagement;
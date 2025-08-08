import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  setAuthToken(token) {
    if (token) {
      this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.api.defaults.headers.common['Authorization'];
    }
  }

  // Auth endpoints
  async login(email, password) {
    // The backend expects query parameters, not form data
    return this.api.post(`/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
  }

  async register(userData) {
    return this.api.post('/register', userData);
  }

  // Category endpoints
  async getCategories() {
    return this.api.get('/category');
  }

  async createCategory(categoryData) {
    return this.api.post('/category', categoryData);
  }

  // Expense endpoints
  async getExpenses() {
    return this.api.get('/expense');
  }

  async createExpense(expenseData) {
    return this.api.post('/expense', expenseData);
  }

  async updateExpense(expenseId, expenseData) {
    return this.api.patch(`/update_expense/${expenseId}`, expenseData);
  }

  async deleteExpense(expenseId) {
    return this.api.delete(`/expense/${expenseId}`);
  }

  async searchExpenses(filters) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, v));
        } else {
          params.append(key, value);
        }
      }
    });
    return this.api.get(`/expenses/search?${params}`);
  }

  // Recurring expense endpoints
  async getRecurringExpenses() {
    return this.api.get('/recurring_expense');
  }

  async createRecurringExpense(recurringData) {
    return this.api.post('/recurring_expense', recurringData);
  }

  async deleteRecurringExpense(recurringId) {
    return this.api.delete(`/recurring_expense/${recurringId}`);
  }

  // Income endpoints
  async getIncomes() {
    return this.api.get('/income');
  }

  async createIncome(incomeData) {
    return this.api.post('/income', incomeData);
  }

  async getIncomeExpenseSummary() {
    return this.api.get('/income_expense_summary');
  }

  // Budget endpoints
  async getBudgets() {
    return this.api.get('/budget');
  }

  async createBudget(budgetData) {
    return this.api.post('/budget', budgetData);
  }

  async getBudgetUtilization() {
    return this.api.get('/budget/utilization');
  }

  async getBudgetHistory() {
    return this.api.get('/budget/history');
  }

  // Reports endpoints
  async getMonthlyReport(year, month) {
    return this.api.get(`/reports/monthly?year=${year}&month=${month}`);
  }

  async getWeeklyReport(year, week) {
    return this.api.get(`/reports/weekly?year=${year}&week=${week}`);
  }

  async getCategoryAnalysis(startDate, endDate) {
    return this.api.get(`/reports/categories?start_date=${startDate}&end_date=${endDate}`);
  }

  async getAverages(startDate, endDate) {
    return this.api.get(`/reports/averages?start_date=${startDate}&end_date=${endDate}`);
  }

  async getTopCategories(limit = 5) {
    return this.api.get(`/reports/top-categories?limit=${limit}`);
  }
}

export const apiService = new ApiService();
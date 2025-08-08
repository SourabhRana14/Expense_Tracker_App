import React from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  PieChart, 
  CreditCard, 
  Target, 
  BarChart3, 
  Shield,
  Smartphone,
  Clock
} from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: <CreditCard className="w-8 h-8" />,
      title: "Expense Tracking",
      description: "Track all your expenses with detailed categorization and payment method tracking"
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Income Management",
      description: "Monitor your income sources and track recurring payments automatically"
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: "Budget Planning",
      description: "Set budgets for different categories and track your spending against them"
    },
    {
      icon: <PieChart className="w-8 h-8" />,
      title: "Financial Reports",
      description: "Get detailed insights with monthly, weekly reports and category analysis"
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Visual Analytics",
      description: "Beautiful charts and graphs to visualize your spending patterns"
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: "Recurring Expenses",
      description: "Set up recurring expenses and never miss tracking regular payments"
    }
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      {/* Header */}
      <header style={{ 
        background: 'rgba(255, 255, 255, 0.95)', 
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
      }}>
        <div className="container" style={{ padding: '1rem 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp style={{ width: '2rem', height: '2rem', color: '#3b82f6' }} />
              <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937' }}>ExpenseTracker</h1>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/login" className="btn btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ padding: '5rem 0', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ 
            fontSize: '3rem', 
            fontWeight: 'bold', 
            color: 'white', 
            marginBottom: '1.5rem',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            Take Control of Your
            <span style={{ color: '#fbbf24' }}> Finances</span>
          </h2>
          <p style={{ 
            fontSize: '1.25rem', 
            color: 'rgba(255, 255, 255, 0.9)', 
            marginBottom: '2rem',
            maxWidth: '48rem',
            margin: '0 auto 2rem auto'
          }}>
            Track expenses, manage budgets, and gain insights into your spending habits 
            with our comprehensive personal finance management tool.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: '1rem 2rem' }}>
              Start Tracking Now
            </Link>
            <Link to="/login" className="btn btn-secondary" style={{ fontSize: '1.125rem', padding: '1rem 2rem' }}>
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '5rem 0', background: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h3 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1rem' }}>
              Everything You Need to Manage Your Money
            </h3>
            <p style={{ fontSize: '1.125rem', color: '#6b7280', maxWidth: '32rem', margin: '0 auto' }}>
              Our comprehensive suite of tools helps you track, analyze, and optimize your financial health.
            </p>
          </div>
          
          <div className="grid grid-3" style={{ gap: '2rem' }}>
            {features.map((feature, index) => (
              <div key={index} className="card" style={{ textAlign: 'center' }}>
                <div style={{ color: '#3b82f6', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                  {feature.icon}
                </div>
                <h4 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '0.75rem' }}>
                  {feature.title}
                </h4>
                <p style={{ color: '#6b7280' }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section style={{ padding: '5rem 0', background: '#f9fafb' }}>
        <div className="container">
          <div className="grid grid-2" style={{ gap: '3rem', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem' }}>
                Why Choose ExpenseTracker?
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <Shield style={{ width: '1.5rem', height: '1.5rem', color: '#10b981', marginTop: '0.25rem' }} />
                  <div>
                    <h4 style={{ fontWeight: '600', color: '#1f2937' }}>Secure & Private</h4>
                    <p style={{ color: '#6b7280' }}>Your financial data is encrypted and secure</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <Smartphone style={{ width: '1.5rem', height: '1.5rem', color: '#10b981', marginTop: '0.25rem' }} />
                  <div>
                    <h4 style={{ fontWeight: '600', color: '#1f2937' }}>Easy to Use</h4>
                    <p style={{ color: '#6b7280' }}>Intuitive interface designed for everyone</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <BarChart3 style={{ width: '1.5rem', height: '1.5rem', color: '#10b981', marginTop: '0.25rem' }} />
                  <div>
                    <h4 style={{ fontWeight: '600', color: '#1f2937' }}>Powerful Analytics</h4>
                    <p style={{ color: '#6b7280' }}>Get insights that help you make better financial decisions</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="card" style={{ padding: '2rem' }}>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem', textAlign: 'center' }}>
                Ready to Get Started?
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Link 
                  to="/register" 
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', fontSize: '1.125rem', padding: '1rem' }}
                >
                  Create Free Account
                </Link>
                <Link 
                  to="/login" 
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'center', fontSize: '1.125rem', padding: '1rem' }}
                >
                  Sign In to Dashboard
                </Link>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', textAlign: 'center', marginTop: '1rem' }}>
                No credit card required. Start tracking in minutes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#1f2937', color: 'white', padding: '3rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
            <TrendingUp style={{ width: '2rem', height: '2rem', color: '#60a5fa' }} />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>ExpenseTracker</h1>
          </div>
          <div style={{ textAlign: 'center', color: '#9ca3af' }}>
            <p>&copy; 2024 ExpenseTracker. All rights reserved.</p>
            <p style={{ marginTop: '0.5rem' }}>Take control of your financial future today.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
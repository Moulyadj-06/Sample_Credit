import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Database, Shield, CreditCard, TrendingUp, FileText, Menu, Moon, Sun } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';

export default function Sidebar({ darkMode, setDarkMode }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: BarChart3 },
    { path: '/data-generation', label: 'Data Generation', icon: Database },
    { path: '/risk-analysis', label: 'Risk Analysis', icon: Shield },
    { path: '/fraud-detection', label: 'Fraud Detection', icon: Shield },
    { path: '/credit-recommendations', label: 'Credit Limits', icon: CreditCard },
    { path: '/transaction-analytics', label: 'Transactions', icon: TrendingUp },
    { path: '/reports', label: 'Reports', icon: FileText },
  ];

  return (
    <>
      {/* Mobile toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          data-testid="mobile-menu-toggle"
          variant="outline"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen bg-card border-r border-border transition-all duration-300 z-40 ${
          collapsed ? '-translate-x-full lg:translate-x-0 lg:w-64' : 'translate-x-0 w-64'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-border">
            <h1 className="text-2xl font-bold tracking-tight" data-testid="app-title">
              CreditRisk<span className="text-primary">.AI</span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">UPI Credit Analytics</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1" data-testid="sidebar-navigation">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  className={`flex items-center gap-3 px-4 py-3 rounded-md font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-border">
            <Button
              data-testid="dark-mode-toggle"
              variant="outline"
              className="w-full justify-start gap-3"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}

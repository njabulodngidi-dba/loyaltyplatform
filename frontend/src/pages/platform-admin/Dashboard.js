import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Building2, Users, TrendingUp, Award, Plus, LogOut } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PlatformAdminDashboard() {
  const [stats, setStats] = useState(null);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch stats');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight" data-testid="platform-dashboard-title">Platform Admin</h1>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => navigate('/admin/companies')}
              variant="outline"
              data-testid="view-companies-button"
            >
              <Building2 className="w-4 h-4 mr-2" />
              Companies
            </Button>
            <Button
              onClick={() => navigate('/admin/companies/new')}
              data-testid="add-company-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Company
            </Button>
            <Button
              onClick={handleLogout}
              variant="ghost"
              data-testid="admin-logout-button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="stat-card" data-testid="stat-companies">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Companies</CardTitle>
              <Building2 className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.total_companies || 0}</div>
            </CardContent>
          </Card>

          <Card className="stat-card" data-testid="stat-customers">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Customers</CardTitle>
              <Users className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.total_customers || 0}</div>
            </CardContent>
          </Card>

          <Card className="stat-card" data-testid="stat-visits">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Visits</CardTitle>
              <TrendingUp className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.total_visits || 0}</div>
            </CardContent>
          </Card>

          <Card className="stat-card" data-testid="stat-rewards">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Rewards</CardTitle>
              <Award className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.total_rewards || 0}</div>
            </CardContent>
          </Card>
        </div>

        <Card data-testid="welcome-card">
          <CardHeader>
            <CardTitle>Welcome to Loyalty Management Platform</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-4">
              Manage all your companies, track customer loyalty programs, and monitor platform performance from one central dashboard.
            </p>
            <Button onClick={() => navigate('/admin/companies')} data-testid="get-started-button">
              Get Started
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
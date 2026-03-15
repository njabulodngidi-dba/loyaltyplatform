import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCompany } from '../../contexts/CompanyContext';
import axios from 'axios';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Users, TrendingUp, Award, UserPlus, QrCode, Settings, LogOut } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CompanyAdminDashboard() {
  const [stats, setStats] = useState(null);
  const { token, logout } = useAuth();
  const { company } = useCompany();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch stats');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/company/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight" data-testid="company-dashboard-title">
                {company?.name || 'Company Dashboard'}
              </h1>
              <p className="text-sm text-slate-600">Manage your loyalty program</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => navigate('/company/settings')}
                variant="outline"
                data-testid="settings-button"
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
              <Button
                onClick={handleLogout}
                variant="ghost"
                data-testid="company-logout-button"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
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
              <CardTitle className="text-sm font-medium text-slate-600">Rewards Issued</CardTitle>
              <Award className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.total_rewards || 0}</div>
            </CardContent>
          </Card>

          <Card className="stat-card" data-testid="stat-active">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Active (30d)</CardTitle>
              <Users className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.active_customers || 0}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card data-testid="quick-actions-card">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                onClick={() => navigate('/company/customers')}
                variant="outline"
                className="w-full justify-start"
                data-testid="manage-customers-button"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Manage Customers
              </Button>
              <Button
                onClick={() => navigate('/company/visits')}
                variant="outline"
                className="w-full justify-start"
                data-testid="record-visit-button"
              >
                <QrCode className="w-4 h-4 mr-2" />
                Record Visit / Scan QR
              </Button>
            </CardContent>
          </Card>

          <Card data-testid="info-card">
            <CardHeader>
              <CardTitle>Loyalty Program Info</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subdomain:</span>
                  <span className="font-medium">{company?.subdomain}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Primary Color:</span>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: company?.primary_color }}
                    />
                    <span className="font-medium">{company?.primary_color}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
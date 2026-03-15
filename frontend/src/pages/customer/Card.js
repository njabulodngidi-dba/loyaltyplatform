import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Progress } from '../../components/ui/progress';
import { Gift, History, Award, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import '@/App.css';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CustomerCard() {
  const [cardData, setCardData] = useState(null);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCardData();
  }, []);

  const fetchCardData = async () => {
    try {
      const response = await axios.get(`${API}/customer/card`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCardData(response.data);
    } catch (error) {
      toast.error('Failed to fetch card data');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!cardData) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  const { customer, loyalty_rule, company } = cardData;
  const progress = loyalty_rule ? (customer.current_visits / loyalty_rule.visits_required) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold" data-testid="customer-card-title">
            {company?.name || 'Loyalty Card'}
          </h1>
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            data-testid="customer-logout-button"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Card
          className="loyalty-card"
          data-testid="loyalty-card"
          style={{
            background: `linear-gradient(135deg, ${company?.primary_color || '#0F172A'} 0%, ${company?.secondary_color || '#64748B'} 100%)`
          }}
        >
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-white/80 text-sm">Customer</p>
                <h2 className="text-2xl font-bold text-white">{customer.name}</h2>
              </div>
              <div className="text-right">
                <p className="text-white/80 text-sm">Total Visits</p>
                <p className="text-3xl font-bold text-white">{customer.total_visits}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-white text-sm">
                <span>Progress to next reward</span>
                <span className="font-medium">
                  {customer.current_visits} / {loyalty_rule?.visits_required || 0}
                </span>
              </div>
              <Progress
                value={progress}
                className="h-3 bg-white/20"
                data-testid="loyalty-progress"
              />
            </div>

            <div className="mt-6 flex items-center justify-between text-white/90 text-sm">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4" />
                <span>{customer.total_rewards} Rewards Earned</span>
              </div>
              {loyalty_rule?.reward_type === 'free_service' && (
                <span className="bg-white/20 px-3 py-1 rounded-full">Free Service</span>
              )}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => navigate('/history')}
            variant="outline"
            className="h-20 flex flex-col items-center justify-center gap-2"
            data-testid="view-history-button"
          >
            <History className="w-5 h-5" />
            <span>Visit History</span>
          </Button>
          <Button
            onClick={() => navigate('/rewards')}
            variant="outline"
            className="h-20 flex flex-col items-center justify-center gap-2"
            data-testid="view-rewards-button"
          >
            <Gift className="w-5 h-5" />
            <span>My Rewards</span>
          </Button>
        </div>

        {customer.birthday && (
          <Card data-testid="birthday-card">
            <CardHeader>
              <CardTitle className="text-lg">Birthday Reward</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">
                Your birthday is on <strong>{new Date(customer.birthday).toLocaleDateString()}</strong>
              </p>
              {loyalty_rule?.birthday_reward_enabled && (
                <p className="text-sm text-green-600 mt-2">
                  You're eligible for a special birthday reward!
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
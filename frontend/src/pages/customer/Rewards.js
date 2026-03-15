import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowLeft, Gift, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CustomerRewards() {
  const [rewards, setRewards] = useState([]);
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchRewards();
  }, []);

  const fetchRewards = async () => {
    try {
      const response = await axios.get(`${API}/customer/rewards`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRewards(response.data);
    } catch (error) {
      toast.error('Failed to fetch rewards');
    }
  };

  const getRewardLabel = (reward) => {
    if (reward.reward_type === 'free_service') return 'Free Service';
    if (reward.reward_type === 'discount_percent') return `${reward.reward_value}% Off`;
    if (reward.reward_type === 'discount_fixed') return `$${reward.reward_value} Off`;
    return 'Reward';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
          <Button
            onClick={() => navigate('/card')}
            variant="ghost"
            size="icon"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="rewards-title">My Rewards</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <Card data-testid="rewards-card">
          <CardHeader>
            <CardTitle>All Rewards</CardTitle>
          </CardHeader>
          <CardContent>
            {rewards.length === 0 ? (
              <div className="text-center py-12" data-testid="no-rewards-message">
                <Gift className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No rewards earned yet</p>
                <p className="text-sm text-slate-500 mt-2">Keep visiting to earn your first reward!</p>
              </div>
            ) : (
              <div className="space-y-4" data-testid="rewards-list">
                {rewards.map((reward) => (
                  <div
                    key={reward.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border-2 border-slate-200"
                    data-testid={`reward-item-${reward.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                        <Gift className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-lg">{getRewardLabel(reward)}</p>
                        <p className="text-sm text-slate-600">
                          Earned {new Date(reward.earned_at).toLocaleDateString()}
                        </p>
                        {reward.is_birthday_reward && (
                          <span className="inline-block mt-1 text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                            Birthday Reward
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {reward.redeemed ? (
                        <>
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-sm text-green-600 font-medium">Redeemed</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-5 h-5 text-blue-600" />
                          <span className="text-sm text-blue-600 font-medium">Available</span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
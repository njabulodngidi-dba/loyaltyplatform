import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCompany } from '../../contexts/CompanyContext';
import axios from 'axios';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CompanyAdminSettings() {
  const { loyaltyRule } = useCompany();
  const [formData, setFormData] = useState({
    visits_required: 6,
    reward_type: 'free_service',
    reward_value: null,
    reset_after_reward: true,
    birthday_reward_enabled: false,
    birthday_reward_type: null,
    birthday_reward_value: null,
    visits_expire_months: null,
  });
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loyaltyRule) {
      setFormData(loyaltyRule);
    }
  }, [loyaltyRule]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`${API}/company/settings`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Settings updated successfully!');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
          <Button
            onClick={() => navigate('/company/dashboard')}
            variant="ghost"
            size="icon"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="settings-title">Loyalty Settings</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card data-testid="reward-rules-card">
            <CardHeader>
              <CardTitle>Reward Rules</CardTitle>
              <CardDescription>Configure how customers earn rewards</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="visits_required" data-testid="visits-required-label">Visits Required for Reward</Label>
                <Input
                  id="visits_required"
                  type="number"
                  min="1"
                  value={formData.visits_required}
                  onChange={(e) => setFormData({ ...formData, visits_required: parseInt(e.target.value) })}
                  required
                  data-testid="visits-required-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reward_type" data-testid="reward-type-label">Reward Type</Label>
                <Select
                  value={formData.reward_type}
                  onValueChange={(value) => setFormData({ ...formData, reward_type: value })}
                >
                  <SelectTrigger data-testid="reward-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free_service">Free Service</SelectItem>
                    <SelectItem value="discount_percent">Discount Percentage</SelectItem>
                    <SelectItem value="discount_fixed">Fixed Discount</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.reward_type !== 'free_service' && (
                <div className="space-y-2">
                  <Label htmlFor="reward_value" data-testid="reward-value-label">
                    Reward Value {formData.reward_type === 'discount_percent' ? '(%)' : '($)'}
                  </Label>
                  <Input
                    id="reward_value"
                    type="number"
                    min="0"
                    value={formData.reward_value || ''}
                    onChange={(e) => setFormData({ ...formData, reward_value: parseFloat(e.target.value) })}
                    data-testid="reward-value-input"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card data-testid="birthday-rewards-card">
            <CardHeader>
              <CardTitle>Birthday Rewards</CardTitle>
              <CardDescription>Offer special rewards during customer birthdays</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="birthday_reward_enabled"
                  checked={formData.birthday_reward_enabled}
                  onChange={(e) => setFormData({ ...formData, birthday_reward_enabled: e.target.checked })}
                  data-testid="birthday-enabled-checkbox"
                  className="w-4 h-4"
                />
                <Label htmlFor="birthday_reward_enabled" data-testid="birthday-enabled-label">
                  Enable Birthday Rewards
                </Label>
              </div>

              {formData.birthday_reward_enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="birthday_reward_type" data-testid="birthday-reward-type-label">Birthday Reward Type</Label>
                    <Select
                      value={formData.birthday_reward_type || ''}
                      onValueChange={(value) => setFormData({ ...formData, birthday_reward_type: value })}
                    >
                      <SelectTrigger data-testid="birthday-reward-type-select">
                        <SelectValue placeholder="Select reward type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free_service">Free Service</SelectItem>
                        <SelectItem value="discount_percent">Discount Percentage</SelectItem>
                        <SelectItem value="discount_fixed">Fixed Discount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.birthday_reward_type && formData.birthday_reward_type !== 'free_service' && (
                    <div className="space-y-2">
                      <Label htmlFor="birthday_reward_value" data-testid="birthday-reward-value-label">
                        Birthday Reward Value {formData.birthday_reward_type === 'discount_percent' ? '(%)' : '($)'}
                      </Label>
                      <Input
                        id="birthday_reward_value"
                        type="number"
                        min="0"
                        value={formData.birthday_reward_value || ''}
                        onChange={(e) => setFormData({ ...formData, birthday_reward_value: parseFloat(e.target.value) })}
                        data-testid="birthday-reward-value-input"
                      />
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/company/dashboard')}
              data-testid="cancel-button"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} data-testid="save-settings-button">
              {loading ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
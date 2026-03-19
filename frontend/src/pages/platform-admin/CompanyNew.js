import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PlatformAdminCompanyNew() {
  const [formData, setFormData] = useState({
    name: '',
    subdomain: '',
    logo_url: '',
    primary_color: '#0F172A',
    secondary_color: '#64748B',
    banner_url: '',
  });

  const [loyaltyRule, setLoyaltyRule] = useState({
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(
        `${API}/admin/companies`,
        { ...formData, loyalty_rule: loyaltyRule },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Company created successfully!');
      navigate('/admin/companies');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create company');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
          <Button
            onClick={() => navigate('/admin/companies')}
            variant="ghost"
            size="icon"
            data-testid="back-to-companies-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="new-company-title">Add New Company</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card data-testid="company-details-card">
            <CardHeader>
              <CardTitle>Company Details</CardTitle>
              <CardDescription>Basic information about the company</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="company-name" data-testid="company-name-label">Company Name</Label>
                <Input
                  id="company-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="AutoCarWash"
                  required
                  data-testid="company-name-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company-subdomain" data-testid="subdomain-label">Subdomain</Label>
                <Input
                  id="company-subdomain"
                  value={formData.subdomain}
                  onChange={(e) => setFormData({ ...formData, subdomain: e.target.value.toLowerCase() })}
                  placeholder="autocarwash"
                  required
                  data-testid="subdomain-input"
                />
                <p className="text-sm text-slate-500">
                  Customers will access: {formData.subdomain || 'subdomain'}.yourapp.com
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primary_color" data-testid="primary-color-label">Primary Color</Label>
                  <Input
                    id="primary_color"
                    type="color"
                    value={formData.primary_color}
                    onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                    data-testid="primary-color-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondary_color" data-testid="secondary-color-label">Secondary Color</Label>
                  <Input
                    id="secondary_color"
                    type="color"
                    value={formData.secondary_color}
                    onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                    data-testid="secondary-color-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo_url" data-testid="logo-url-label">Logo URL (Optional)</Label>
                <Input
                  id="logo_url"
                  value={formData.logo_url}
                  onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                  placeholder="https://example.com/logo.png"
                  data-testid="logo-url-input"
                />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="loyalty-rules-card">
            <CardHeader>
              <CardTitle>Loyalty Rules</CardTitle>
              <CardDescription>Configure reward rules for this company</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="visits_required" data-testid="visits-required-label">Visits Required for Reward</Label>
                <Input
                  id="visits_required"
                  type="number"
                  min="1"
                  value={loyaltyRule.visits_required}
                  onChange={(e) => setLoyaltyRule({ ...loyaltyRule, visits_required: parseInt(e.target.value) })}
                  required
                  data-testid="visits-required-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reward_type" data-testid="reward-type-label">Reward Type</Label>
                <Select
                  value={loyaltyRule.reward_type}
                  onValueChange={(value) => setLoyaltyRule({ ...loyaltyRule, reward_type: value })}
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

              {loyaltyRule.reward_type !== 'free_service' && (
                <div className="space-y-2">
                  <Label htmlFor="reward_value" data-testid="reward-value-label">
                    Reward Value {loyaltyRule.reward_type === 'discount_percent' ? '(%)' : '($)'}
                  </Label>
                  <Input
                    id="reward_value"
                    type="number"
                    min="0"
                    value={loyaltyRule.reward_value || ''}
                    onChange={(e) => setLoyaltyRule({ ...loyaltyRule, reward_value: parseFloat(e.target.value) })}
                    data-testid="reward-value-input"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin/companies')}
              data-testid="cancel-button"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} data-testid="create-company-button">
              {loading ? 'Creating...' : 'Create Company'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
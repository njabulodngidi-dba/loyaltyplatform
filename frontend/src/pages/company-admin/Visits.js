import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { ArrowLeft, Plus, QrCode as QrCodeIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Html5Qrcode } from 'html5-qrcode';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CompanyAdminVisits() {
  const [customers, setCustomers] = useState([]);
  const [visits, setVisits] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [scanner, setScanner] = useState(null);
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomers();
    fetchVisits();
  }, []);

  useEffect(() => {
    if (showScanner) {
      startScanner();
    } else {
      stopScanner();
    }
    return () => stopScanner();
  }, [showScanner]);

  const fetchCustomers = async () => {
    try {
      const response = await axios.get(`${API}/customers`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomers(response.data);
    } catch (error) {
      console.error('Failed to fetch customers', error);
    }
  };

  const fetchVisits = async () => {
    try {
      const response = await axios.get(`${API}/visits`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVisits(response.data);
    } catch (error) {
      console.error('Failed to fetch visits', error);
    }
  };

  const handleManualVisit = async () => {
    if (!selectedCustomer) {
      toast.error('Please select a customer');
      return;
    }

    try {
      await axios.post(
        `${API}/visits`,
        { customer_id: selectedCustomer },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Visit recorded successfully!');
      setSelectedCustomer('');
      fetchVisits();
      fetchCustomers();
    } catch (error) {
      toast.error('Failed to record visit');
    }
  };

  const startScanner = async () => {
    try {
      const html5QrCode = new Html5Qrcode('qr-reader');
      setScanner(html5QrCode);
      
      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        async (decodedText) => {
          await handleQRScan(decodedText);
        },
        (error) => {
          console.log('QR scan error:', error);
        }
      );
    } catch (error) {
      console.error('Failed to start scanner', error);
      toast.error('Failed to start camera');
    }
  };

  const stopScanner = async () => {
    if (scanner) {
      try {
        await scanner.stop();
        scanner.clear();
      } catch (error) {
        console.error('Failed to stop scanner', error);
      }
    }
  };

  const handleQRScan = async (customerId) => {
    try {
      await axios.post(
        `${API}/visits`,
        { customer_id: customerId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Visit recorded via QR scan!');
      setShowScanner(false);
      fetchVisits();
      fetchCustomers();
    } catch (error) {
      toast.error('Failed to record visit');
    }
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    return customer?.name || 'Unknown';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate('/company/dashboard')}
              variant="ghost"
              size="icon"
              data-testid="back-button"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="visits-title">Record Visit</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Card data-testid="manual-visit-card">
          <CardHeader>
            <CardTitle>Manual Visit Entry</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                <SelectTrigger className="flex-1" data-testid="customer-select">
                  <SelectValue placeholder="Select a customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name} - {customer.current_visits} visits
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleManualVisit} data-testid="record-visit-button">
                <Plus className="w-4 h-4 mr-2" />
                Record Visit
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="qr-scanner-card">
          <CardHeader>
            <CardTitle>QR Code Scanner</CardTitle>
          </CardHeader>
          <CardContent>
            <Dialog open={showScanner} onOpenChange={setShowScanner}>
              <DialogTrigger asChild>
                <Button data-testid="open-scanner-button">
                  <QrCodeIcon className="w-4 h-4 mr-2" />
                  Scan Customer QR
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md" data-testid="scanner-dialog">
                <DialogHeader>
                  <DialogTitle>Scan QR Code</DialogTitle>
                </DialogHeader>
                <div className="qr-scanner-container">
                  <div id="qr-reader" data-testid="qr-reader"></div>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Card data-testid="recent-visits-card">
          <CardHeader>
            <CardTitle>Recent Visits</CardTitle>
          </CardHeader>
          <CardContent>
            {visits.length === 0 ? (
              <p className="text-slate-600 text-center py-8" data-testid="no-visits-message">No visits recorded yet</p>
            ) : (
              <Table data-testid="visits-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visits.slice(0, 20).map((visit) => (
                    <TableRow key={visit.id} data-testid={`visit-row-${visit.id}`}>
                      <TableCell className="font-medium">{getCustomerName(visit.customer_id)}</TableCell>
                      <TableCell>{new Date(visit.timestamp).toLocaleString()}</TableCell>
                      <TableCell>{visit.notes || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
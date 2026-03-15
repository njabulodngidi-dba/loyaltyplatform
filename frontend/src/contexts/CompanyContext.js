import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const CompanyContext = createContext();

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompany must be used within CompanyProvider');
  }
  return context;
};

export const CompanyProvider = ({ children }) => {
  const [company, setCompany] = useState(null);
  const [loyaltyRule, setLoyaltyRule] = useState(null);
  const [loading, setLoading] = useState(true);

  const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

  useEffect(() => {
    const fetchCompanyProfile = async () => {
      try {
        const response = await axios.get(`${API}/company/profile`);
        setCompany(response.data.company);
        setLoyaltyRule(response.data.loyalty_rule);
        
        if (response.data.company) {
          document.documentElement.style.setProperty('--tenant-primary', response.data.company.primary_color);
          document.documentElement.style.setProperty('--tenant-secondary', response.data.company.secondary_color);
        }
      } catch (error) {
        console.log('No company context (likely platform admin)');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyProfile();
  }, [API]);

  return (
    <CompanyContext.Provider value={{ company, loyaltyRule, loading }}>
      {children}
    </CompanyContext.Provider>
  );
};

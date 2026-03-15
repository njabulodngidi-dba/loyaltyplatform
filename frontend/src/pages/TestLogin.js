import React, { useState } from 'react';
import axios from 'axios';

export default function TestLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  // Add window-level logging to verify component is working
  React.useEffect(() => {
    console.log('TestLogin component mounted');
    window.testLoginMounted = true;
    
    // Make login function globally accessible
    window.doLogin = async (email, password) => {
      console.log('window.doLogin called', { email, password });
      
      try {
        const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
        const response = await fetch(`${API}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        console.log('Login response:', data);
        
        if (data.token) {
          localStorage.setItem('token', data.token);
          alert('Login successful! Redirecting...');
          window.location.href = '/admin/dashboard';
        } else {
          alert('Login failed: ' + (data.detail || 'Unknown error'));
        }
      } catch (error) {
        console.error('Login error:', error);
        alert('Login error: ' + error.message);
      }
    };
    
    console.log('window.doLogin function registered');
  }, []);
  
  const handleSubmitNative = async () => {
    console.log('handleSubmitNative called via native listener!');
    const emailInput = document.querySelector('input[type="email"]');
    const passwordInput = document.querySelector('input[type="password"]');
    
    const emailValue = emailInput?.value || '';
    const passwordValue = passwordInput?.value || '';
    
    console.log('Values:', { email: emailValue, password: passwordValue });
    
    const messageDiv = document.querySelector('#message');
    if (messageDiv) {
      messageDiv.textContent = 'Logging in...';
      messageDiv.style.display = 'block';
    }
    
    try {
      const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
      console.log('Making API call to:', `${API}/auth/login`);
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailValue, password: passwordValue })
      });
      
      const data = await response.json();
      console.log('API response:', data);
      
      if (data.token) {
        localStorage.setItem('token', data.token);
        if (messageDiv) {
          messageDiv.textContent = 'Success! Token saved. Redirecting...';
        }
        setTimeout(() => {
          window.location.href = '/admin/dashboard';
        }, 1000);
      }
    } catch (error) {
      console.error('Login error:', error);
      if (messageDiv) {
        messageDiv.textContent = `Error: ${error.message}`;
      }
    }
  };

  const handleSubmit = async () => {
    console.log('handleSubmit called!', { email, password });
    setMessage('Logging in...');
    
    try {
      const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
      console.log('Making API call to:', `${API}/auth/login`);
      const response = await axios.post(`${API}/auth/login`, { email, password });
      console.log('API response:', response.data);
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        setMessage('Success! Token saved. Redirecting...');
        setTimeout(() => {
          window.location.href = '/admin/dashboard';
        }, 1000);
      }
    } catch (error) {
      console.error('Login error:', error);
      setMessage(`Error: ${error.response?.data?.detail || error.message}`);
    }
  };

  return (
    <div style={{ padding: '50px', maxWidth: '400px', margin: '0 auto' }}>
      <h1>Test Login</h1>
      <div>
        <div style={{ marginBottom: '10px' }}>
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>
        <button
          id="login-button"
          onClick={() => {
            console.log('Inline onClick called!');
            handleSubmit();
          }}
          style={{ padding: '10px 20px', cursor: 'pointer', width: '100%' }}
        >
          Login
        </button>
      </div>
      <div id="message" style={{ marginTop: '20px', padding: '10px', background: '#f0f0f0', display: 'none' }}></div>
      {message && <div style={{ marginTop: '10px', padding: '10px', background: '#e0e0e0' }}>{message}</div>}
    </div>
  );
}

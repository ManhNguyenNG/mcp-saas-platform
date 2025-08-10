import React, { useState, useEffect } from 'react';
import { AuthService, AuthToken } from '../services/authService';

interface LoginPanelProps {
  onLogin: () => void;
}

export default function LoginPanel({ onLogin }: LoginPanelProps) {
  const [token, setToken] = useState('');
  const [parsedToken, setParsedToken] = useState<AuthToken | null>(null);
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    // Charger le token existant
    const existingToken = AuthService.getToken();
    if (existingToken) {
      setToken(existingToken);
      const parsed = AuthService.parseToken(existingToken);
      setParsedToken(parsed);
      setIsValid(!!parsed);
    }
  }, []);

  const handleTokenChange = (newToken: string) => {
    setToken(newToken);
    const parsed = AuthService.parseToken(newToken);
    setParsedToken(parsed);
    setIsValid(!!parsed);
  };

  const handleLogin = () => {
    if (isValid && parsedToken) {
      AuthService.setToken(token);
      onLogin();
    }
  };

  const handleDemoLogin = () => {
    const demoToken = 'u:demo|s:github,aws';
    setToken(demoToken);
    const parsed = AuthService.parseToken(demoToken);
    setParsedToken(parsed);
    setIsValid(true);
    AuthService.setToken(demoToken);
    onLogin();
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      backgroundColor: '#f5f5f5'
    }}>
      <div style={{
        background: 'white',
        padding: '30px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        maxWidth: '400px',
        width: '100%'
      }}>
        <h2 style={{ margin: '0 0 20px 0', textAlign: 'center', color: '#333' }}>
          🔐 Connexion MCP SaaS Platform
        </h2>
        
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
            Token d'authentification:
          </label>
          <input
            type="text"
            value={token}
            onChange={(e) => handleTokenChange(e.target.value)}
            placeholder="u:user|s:scope1,scope2"
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          />
        </div>

        {parsedToken && (
          <div style={{
            background: '#f0f8ff',
            padding: '10px',
            borderRadius: '4px',
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            <strong>Utilisateur:</strong> {parsedToken.userId}<br/>
            <strong>Scopes:</strong> {parsedToken.scopes.join(', ')}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
          <button
            onClick={handleLogin}
            disabled={!isValid}
            style={{
              padding: '12px',
              backgroundColor: isValid ? '#2563eb' : '#ccc',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isValid ? 'pointer' : 'not-allowed',
              fontSize: '16px',
              fontWeight: 'bold'
            }}
          >
            Se connecter
          </button>
          
          <button
            onClick={handleDemoLogin}
            style={{
              padding: '10px',
              backgroundColor: '#16a34a',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Utiliser le compte de démonstration
          </button>
        </div>

        <div style={{
          marginTop: '20px',
          padding: '15px',
          background: '#fef3c7',
          borderRadius: '4px',
          fontSize: '14px',
          color: '#92400e'
        }}>
          <strong>💡 Exemples de tokens:</strong><br/>
          • <code>u:alice|s:github,aws</code><br/>
          • <code>u:bob|s:github</code><br/>
          • <code>u:admin|s:github,aws,azure</code>
        </div>
      </div>
    </div>
  );
}

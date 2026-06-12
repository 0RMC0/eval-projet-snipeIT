import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const Login = () => {
  const { isAuthenticated, login, defaultPin } = useAuth();
  const [pin, setPin] = useState(defaultPin);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/backoffice');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const success = login(pin);
    if (success) {
      setError('');
      navigate('/backoffice');
    } else {
      setError('Code d\'accès incorrect');
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <h1>Accès Backoffice</h1>
          <p>Entrez le code unique pour accéder à l'administration</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="pin-code">Code d'accès</label>
            <input
              id="pin-code"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Entrez le code"
              className={error ? 'error-input' : ''}
              required
            />
            {error && <span className="error-text">{error}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Se connecter
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

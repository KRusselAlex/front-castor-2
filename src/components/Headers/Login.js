import './Headers.css';
import React, { useState } from 'react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showLogin, setShowLogin] = useState(false);

  const handleLogin = (event) => {
    event.preventDefault();
    // Login logic here
  };

  const handleShowLogin = () => {
    setShowLogin(!showLogin);
  };

  return (
    <div className="relative inline-block">
      <button
        className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        onClick={handleShowLogin}
      >
        Login
      </button>
      {showLogin && (
        <div
          className="absolute top-full left-0 w-full bg-white border border-gray-300 rounded-md shadow-sm py-2"
        >
          <form onSubmit={handleLogin}>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email"
              className="block py-2 px-4 border border-gray-300 rounded-md shadow-sm"
            />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              className="block py-2 px-4 border border-gray-300 rounded-md shadow-sm"
            />
            <button
              type="submit"
              className="bg-indigo-500 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md"
            >
              Login
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Login;
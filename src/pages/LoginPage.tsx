import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { LoginUser } from '../utils/api/whiteboard-api/login';
import WhiteBoardImg from '../assets/images/whiteboard.png';

interface LoginPageProps {
  onLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await LoginUser({ email });

      // ✅ SAVE LOGIN STATE
      localStorage.setItem(
        'loginData',
        JSON.stringify({
          email,
          loggedInAt: Date.now(),
        })
      );

      toast.success('Login successful!');
      onLogin();
      navigate('/dashboard');
    } catch (err) {
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-10 rounded-2xl shadow-xl w-96"
      >
        <img
          src={WhiteBoardImg}
          alt="Whiteboard Logo"
          className="w-16 h-16 mx-auto mb-6"
        />

        <h2 className="text-3xl font-bold mb-6 text-center">
          Teacher Login
        </h2>

        <label className="block text-sm font-medium mb-2">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 border rounded-lg mb-4"
          placeholder="Enter email"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default LoginPage;

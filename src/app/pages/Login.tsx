import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ChevronLeft, Facebook } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Demo authentication
    setTimeout(() => {
      if (email === 'demo@medics.com' && password === 'demo123') {
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('user', JSON.stringify({ name: 'Dr. Sarah Wilson', email }));
        navigate('/');
      } else {
        setError('Invalid credentials. Please try again.');
        setLoading(false);
      }
    }, 1000);
  };

  const fillDemoCredentials = () => {
    setEmail('demo@medics.com');
    setPassword('demo123');
    setError('');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col px-6 py-8 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-10 relative">
        <button className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-800" />
        </button>
        <h1 className="text-[18px] font-bold text-gray-900 absolute left-1/2 -translate-x-1/2">Login</h1>
        <div className="w-6" /> {/* Spacer for centering */}
      </div>

      {/* Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-12 py-6 rounded-2xl bg-gray-50 border-gray-100 focus:ring-[#199A8E] focus:border-[#199A8E]"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-12 pr-12 py-6 rounded-2xl bg-gray-50 border-gray-100 focus:ring-[#199A8E] focus:border-[#199A8E]"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="button" className="text-[#199A8E] text-sm font-medium hover:underline">
            Forgot Password?
          </button>
        </div>

        {error && (
          <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg">
            {error}
          </div>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-[#199A8E] hover:bg-[#158278] text-white py-6 rounded-full text-base font-semibold shadow-none"
        >
          {loading ? 'Logging in...' : 'Login'}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-gray-500 text-sm">
          Don't have an account?{' '}
          <button className="text-[#199A8E] font-medium hover:underline">Sign Up</button>
        </p>
      </div>

      <div className="mt-4 text-center">
         <button 
           type="button" 
           onClick={fillDemoCredentials}
           className="text-xs text-gray-400 hover:text-[#199A8E] underline"
         >
           Auto-fill Demo Credentials
         </button>
      </div>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-100"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-gray-400">OR</span>
        </div>
      </div>

      <div className="space-y-3">
        <button className="w-full flex items-center justify-center gap-3 py-3.5 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors">
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          <span className="text-gray-700 font-medium">Sign in with Google</span>
        </button>
        
        <button className="w-full flex items-center justify-center gap-3 py-3.5 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.21-.93 3.69-.74 1.6.21 2.8.96 3.61 2.14-3.54 1.87-2.67 6.94.88 8.65-.24.74-.53 1.44-.88 2.18h.01zM14.9 5.34c.56-1.12.38-2.61-.71-3.66C13.06.66 11.69.44 11.08 1.5c-.65 1.14-.38 2.58.73 3.65 1.15 1.1 2.52 1.3 3.09.19z" />
          </svg>
          <span className="text-gray-700 font-medium">Sign in with Apple</span>
        </button>

        <button className="w-full flex items-center justify-center gap-3 py-3.5 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors">
          <Facebook className="w-5 h-5 text-[#1877F2]" fill="#1877F2" />
          <span className="text-gray-700 font-medium">Sign in with Facebook</span>
        </button>
      </div>
    </div>
  );
}

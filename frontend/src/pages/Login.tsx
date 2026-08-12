import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { useAppStore } from '../store/useAppStore';
import { 
  LogIn, 
  UserPlus, 
  ShieldAlert, 
  ArrowLeft, 
  User, 
  Lock, 
  Mail,
  Phone
} from 'lucide-react';

const styles = `
  @import url("https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap");

  .login-signup-body {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: "Poppins", sans-serif;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background: #0C0C0C;
    position: relative;
    overflow: hidden;
  }

  .login-signup-body * {
    box-sizing: border-box;
    font-family: "Poppins", sans-serif;
  }

  .login-signup-body .container {
    position: relative;
    width: 850px;
    height: 575px;
    background: #111214;
    margin: 20px;
    border-radius: 30px;
    border: 1px solid rgba(215, 226, 234, 0.15);
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7);
    overflow: hidden;
    z-index: 10;
  }

  .login-signup-body .container h1 {
    font-size: 36px;
    margin: -10px 0;
    color: #ffffff;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .login-signup-body .container p {
    font-size: 14px;
    margin: 15px 0;
    color: rgba(217, 226, 234, 0.5);
  }

  .login-signup-body form {
    width: 100%;
  }

  .login-signup-body .form-box {
    position: absolute;
    right: 0;
    width: 50%;
    height: 100%;
    background: #111214;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    color: #D7E2EA;
    text-align: center;
    padding: 40px;
    z-index: 1;
    transition: 0.6s ease-in-out 1.2s, visibility 0s 1s;
  }

  .login-signup-body .container.active .form-box {
    right: 50%;
  }

  .login-signup-body .form-box.register {
    visibility: hidden;
  }
  .login-signup-body .container.active .form-box.register {
    visibility: visible;
  }

  .login-signup-body .input-box {
    position: relative;
    margin: 20px 0;
    width: 100%;
  }

  .login-signup-body .input-box input {
    width: 100%;
    padding: 13px 50px 13px 20px;
    background: rgba(255, 255, 255, 0.04);
    border: 1.5px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    outline: none;
    font-size: 15px;
    color: #fff;
    font-weight: 500;
    transition: all 0.2s;
  }

  .login-signup-body .input-box input:focus {
    border-color: #f59e0b;
    background: rgba(255, 255, 255, 0.06);
    box-shadow: 0 0 0 1px #f59e0b;
  }

  .login-signup-body .input-box input::placeholder {
    color: rgba(215, 226, 234, 0.3);
    font-weight: 400;
  }

  .login-signup-body .input-box .bx-icon {
    position: absolute;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    color: rgba(215, 226, 234, 0.4);
  }

  .login-signup-body .forgot-link {
    margin: -15px 0 15px;
    width: 100%;
    text-align: right;
  }
  
  .login-signup-body .forgot-link a {
    font-size: 13px;
    color: rgba(215, 226, 234, 0.5);
    text-decoration: none;
    transition: color 0.2s;
  }

  .login-signup-body .forgot-link a:hover {
    color: #f59e0b;
  }

  .login-signup-body .btn {
    width: 100%;
    height: 48px;
    background: linear-gradient(123deg, #1a1205 7%, #d97706 37%, #f59e0b 72%, #92400e 100%);
    box-shadow: 0px 4px 15px rgba(245, 158, 11, 0.3);
    border: 2px solid white;
    border-radius: 12px;
    cursor: pointer;
    font-size: 15px;
    color: #fff;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .login-signup-body .btn:hover:not(:disabled) {
    filter: brightness(1.1);
    transform: scale(1.01);
  }

  .login-signup-body .btn:active:not(:disabled) {
    transform: scale(0.99);
  }

  .login-signup-body .social-icons {
    display: flex;
    justify-content: center;
    gap: 12px;
  }

  .login-signup-body .social-icons button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.03);
    cursor: pointer;
    transition: all 0.2s;
  }

  .login-signup-body .social-icons button:hover {
    background: rgba(255, 255, 255, 0.07);
    border-color: #f59e0b;
  }

  .login-signup-body .toggle-box {
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    pointer-events: none;
  }

  .login-signup-body .toggle-box::before {
    content: "";
    position: absolute;
    left: -250%;
    width: 300%;
    height: 100%;
    background: linear-gradient(123deg, #1a1205 7%, #d97706 37%, #f59e0b 72%, #92400e 100%);
    border-radius: 150px;
    z-index: 2;
    transition: 1.8s ease-in-out;
  }

  .login-signup-body .container.active .toggle-box::before {
    left: 50%;
  }

  .login-signup-body .toggle-panel {
    position: absolute;
    width: 50%;
    height: 100%;
    color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 2;
    transition: 0.6s ease-in-out;
    pointer-events: auto;
    padding: 40px;
    text-align: center;
  }

  .login-signup-body .toggle-panel h1 {
    font-size: 34px;
    font-weight: 900;
    color: #fff;
    margin-bottom: 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .login-signup-body .toggle-panel p {
    color: rgba(255, 255, 255, 0.85);
    font-size: 15px;
    margin-bottom: 25px;
    font-weight: 300;
    line-height: 1.5;
  }

  .login-signup-body .toggle-panel.toggle-left {
    left: 0;
    transition-delay: 1.2s;
  }
  .login-signup-body .container.active .toggle-panel.toggle-left {
    left: -50%;
    transition-delay: 0.6s;
  }

  .login-signup-body .toggle-panel.toggle-right {
    right: -50%;
    transition-delay: 0.6s;
  }
  .login-signup-body .container.active .toggle-panel.toggle-right {
    right: 0;
    transition-delay: 1.2s;
  }

  .login-signup-body .toggle-panel .btn-toggle {
    width: 160px;
    height: 48px;
    background: transparent;
    border: 2.5px solid #fff;
    border-radius: 12px;
    color: #fff;
    font-weight: 700;
    font-size: 15px;
    text-transform: uppercase;
    letter-spacing: 1px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .login-signup-body .toggle-panel .btn-toggle:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: scale(1.02);
  }

  @media screen and (max-width: 650px) {
    .login-signup-body .container {
      height: calc(100vh - 80px);
      display: flex;
      flex-direction: column;
    }

    .login-signup-body .form-box {
      bottom: 0;
      width: 100%;
      height: 70%;
      right: 0;
      padding: 24px;
      background: #111214;
    }

    .login-signup-body .container.active .form-box {
      right: 0;
      bottom: 30%;
    }

    .login-signup-body .toggle-box::before {
      left: 0;
      top: -270%;
      width: 100%;
      height: 300%;
      border-radius: 20vw;
    }

    .login-signup-body .container.active .toggle-box::before {
      left: 0;
      top: 70%;
    }

    .login-signup-body .toggle-panel {
      width: 100%;
      height: 30%;
      padding: 15px;
    }
    
    .login-signup-body .toggle-panel.toggle-left {
      top: 0;
    }
    .login-signup-body .container.active .toggle-panel.toggle-left {
      left: 0;
      top: -30%;
    }

    .login-signup-body .toggle-panel.toggle-right {
      right: 0;
      bottom: -30%;
    }
    .login-signup-body .container.active .toggle-panel.toggle-right {
      bottom: 0;
    }
  }

  @media screen and (max-width: 400px) {
    .login-signup-body .form-box {
      padding: 20px;
    }

    .login-signup-body .toggle-panel h1 {
      font-size: 26px;
    }
  }
`;

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isAdminRegister, setIsAdminRegister] = useState(false);
  const [adminSecretCode, setAdminSecretCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const { login, register, googleLogin, error, setError, loading, token, user } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();

  // Handle mode parameters to trigger animation smooth transition on mount
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const mode = params.get('mode');
    if (mode === 'register') {
      setIsLogin(true);
      const timer = setTimeout(() => {
        setIsLogin(false);
      }, 150);
      return () => clearTimeout(timer);
    } else {
      setIsLogin(true);
    }
  }, [location.search]);

  useEffect(() => {
    if (token && user) {
      navigate('/');
    }
  }, [token, user, navigate]);

  useEffect(() => {
    setError(null);
    setLocalError(null);
    setIsAdminRegister(false);
    setAdminSecretCode('');
  }, [isLogin, setError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email) {
      setLocalError('Please enter your email address.');
      return;
    }

    if (!password) {
      setLocalError('Please enter your password.');
      return;
    }

    if (!isLogin && !name) {
      setLocalError('Please enter your name to register.');
      return;
    }

    if (!isLogin && isAdminRegister && !adminSecretCode) {
      setLocalError('Please provide the Admin Security Key.');
      return;
    }

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(
          name,
          email,
          password,
          phone || undefined,
          isAdminRegister ? 'ADMIN' : 'USER',
          isAdminRegister ? adminSecretCode : undefined
        );
      }
    } catch (err) {
      // Error handled by store
    }
  };

  const handleGoogleSignIn = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLocalError(null);
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        if (!res.ok) {
          throw new Error(`Google profile fetch failed: ${res.statusText}`);
        }
        const profile = await res.json();
        await googleLogin(profile.email, profile.name, profile.picture);
      } catch (err: any) {
        console.error('Google Sign In error:', err);
        const errMsg = err?.response?.data?.error || err?.message || 'Google sign-in failed. Please try again.';
        setLocalError(errMsg);
      }
    },
    onError: (errorResponse) => {
      console.error('Google Sign In OAuth error:', errorResponse);
      setLocalError('Google sign-in failed. Please ensure Authorized JavaScript Origins in Google Cloud Console match your local dev URL (e.g. http://localhost:5173).');
    },
    prompt: 'select_account',
  });

  return (
    <div className="login-signup-body">
      <style>{styles}</style>

      {/* Back to Home Link */}
      <div className="absolute top-6 left-6 z-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 hover:text-black transition-all duration-200 group bg-white/40 border border-black/10 rounded-xl px-4 py-2 hover:bg-white/60"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className={`container ${!isLogin ? 'active' : ''}`}>
        
        {/* LOGIN FORM BOX */}
        <div className="form-box login">
          <form onSubmit={handleSubmit}>
            <h1>Login</h1>
            
            {(error || localError) && isLogin && (
              <div className="flex items-center gap-2 p-3 w-full rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs mb-2 text-left">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{localError || error}</span>
              </div>
            )}

            <div className="input-box">
              <input 
                type="email" 
                placeholder="Email Address" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Mail className="bx-icon" />
            </div>

            <div className="input-box">
              <input 
                type="password" 
                placeholder="Password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Lock className="bx-icon" />
            </div>

            <div className="forgot-link">
              <a href="#">Forgot Password?</a>
            </div>

            <button type="submit" disabled={loading} className="btn">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <LogIn className="w-4.5 h-4.5" />
                  <span>Login</span>
                </>
              )}
            </button>

            <p>or login with social platforms</p>

            <div className="social-icons">
              <button type="button" onClick={() => handleGoogleSignIn()} title="Google">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
              </button>
              <button type="button" title="Facebook">
                <svg className="w-5 h-5 text-[#1877F2]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1V12h3v3h-3v6.8c4.56-.93 8-4.96 8-9.8z"/>
                </svg>
              </button>
              <button type="button" title="GitHub">
                <svg className="w-5 h-5 text-[#333]" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"/>
                </svg>
              </button>
              <button type="button" title="LinkedIn">
                <svg className="w-5 h-5 text-[#0A66C2]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
              </button>
            </div>
          </form>
        </div>

        {/* REGISTER FORM BOX */}
        <div className="form-box register">
          <form onSubmit={handleSubmit}>
            <h1>Registration</h1>

            {(error || localError) && !isLogin && (
              <div className="flex items-center gap-2 p-3 w-full rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs mb-2 text-left">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{localError || error}</span>
              </div>
            )}

            <div className="input-box">
              <input 
                type="text" 
                placeholder="Name" 
                required={!isLogin}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <User className="bx-icon" />
            </div>

            <div className="input-box">
              <input 
                type="email" 
                placeholder="Email" 
                required={!isLogin}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Mail className="bx-icon" />
            </div>

            <div className="input-box">
              <input 
                type="tel" 
                placeholder="Phone Number (Optional)" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Phone className="bx-icon" />
            </div>

            <div className="input-box">
              <input 
                type="password" 
                placeholder="Password" 
                required={!isLogin}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Lock className="bx-icon" />
            </div>

            {/* Optional Admin Registration Checkbox styled cleanly */}
            <div className="w-full flex flex-col items-start gap-2 mb-4 pl-1">
              <label className="flex items-center gap-2 cursor-pointer text-zinc-600 select-none">
                <input
                  type="checkbox"
                  checked={isAdminRegister}
                  onChange={(e) => setIsAdminRegister(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-[#7494ec] focus:ring-[#7494ec] cursor-pointer"
                />
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Register as Admin</span>
              </label>

              {isAdminRegister && (
                <div className="w-full flex flex-col gap-1 mt-1">
                  <input
                    type="password"
                    value={adminSecretCode}
                    onChange={(e) => setAdminSecretCode(e.target.value)}
                    placeholder="Enter Admin Security Key"
                    className="w-full bg-gray-100 border border-gray-300 rounded px-3 py-1.5 text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#7494ec] text-xs"
                  />
                  <p className="text-[10px] text-gray-400 italic pl-1 text-left">
                    Hint: Check backend <code className="font-mono text-purple-600 font-bold bg-gray-100 px-1 rounded">.env</code> key
                  </p>
                </div>
              )}
            </div>

            <button type="submit" disabled={loading} className="btn">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <UserPlus className="w-4.5 h-4.5" />
                  <span>Register</span>
                </>
              )}
            </button>

            <p>or register with social platforms</p>

            <div className="social-icons">
              <button type="button" onClick={() => handleGoogleSignIn()} title="Google">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
              </button>
              <button type="button" title="Facebook">
                <svg className="w-5 h-5 text-[#1877F2]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1V12h3v3h-3v6.8c4.56-.93 8-4.96 8-9.8z"/>
                </svg>
              </button>
              <button type="button" title="GitHub">
                <svg className="w-5 h-5 text-[#333]" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"/>
                </svg>
              </button>
              <button type="button" title="LinkedIn">
                <svg className="w-5 h-5 text-[#0A66C2]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
              </button>
            </div>
          </form>
        </div>

        {/* SLIDING PANEL TOGGLE BOX */}
        <div className="toggle-box">
          
          {/* Left panel shows when .active (Register mode) to click back to Login */}
          <div className="toggle-panel toggle-left">
            <h1>Hello, Welcome!</h1>
            <p>Don't have an account?</p>
            <button 
              type="button"
              className="btn-toggle register-btn"
              onClick={() => setIsLogin(false)}
            >
              Register
            </button>
          </div>

          {/* Right panel shows when inactive (Login mode) to click to Register */}
          <div className="toggle-panel toggle-right">
            <h1>Welcome Back!</h1>
            <p>Already have an account?</p>
            <button 
              type="button"
              className="btn-toggle login-btn"
              onClick={() => setIsLogin(true)}
            >
              Login
            </button>
          </div>
          
        </div>

      </div>
    </div>
  );
}
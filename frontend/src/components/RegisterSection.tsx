import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { User, Mail, Lock, UserPlus, Check, Copy, ArrowRight } from 'lucide-react';
import './RegisterSection.css';

export function RegisterSection() {
  const { register, loading, error, setError, token } = useAppStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setError(null);

    if (!name.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 4) {
      setLocalError('Password must be at least 4 characters.');
      return;
    }

    try {
      await register(name.trim(), email.trim(), password);
      navigate('/dashboard');
    } catch (err: any) {
      // Error handled by store
    }
  };

  const handleCopyInviteLink = () => {
    const inviteUrl = `${window.location.origin}/login?mode=register`;
    navigator.clipboard.writeText(inviteUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <section id="register" className="register-section-container">
      <div className="register-card-wrap">
        {/* Left Column: Info & Steps */}
        <div className="register-info">
          <h2>Register & Join Your Crew</h2>
          <p>
            Create your account in seconds so your friends can search your email and add you directly to trip, roommate, or event groups!
          </p>

          <div className="register-steps-list">
            <div className="register-step-item">
              <div className="register-step-icon">
                <UserPlus size={20} />
              </div>
              <div className="register-step-text">
                <h4>1. Register Your Account</h4>
                <p>Sign up with your name and email to create your EquiSplit profile.</p>
              </div>
            </div>

            <div className="register-step-item">
              <div className="register-step-icon">
                <Mail size={20} />
              </div>
              <div className="register-step-text">
                <h4>2. Share Your Email With Friends</h4>
                <p>Send your registered email address to your group owner or flatmates.</p>
              </div>
            </div>

            <div className="register-step-item">
              <div className="register-step-icon">
                <Check size={20} />
              </div>
              <div className="register-step-text">
                <h4>3. Get Added & Start Splitting</h4>
                <p>They can add you in one click, and you'll instantly see all group balances and expenses!</p>
              </div>
            </div>
          </div>

          <div className="register-copy-box">
            <span>Invite your friends to register:</span>
            <button type="button" onClick={handleCopyInviteLink} className="register-copy-btn">
              {copiedLink ? (
                <span className="flex items-center gap-1 text-emerald-400">
                  <Check size={14} /> Copied Link!
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Copy size={14} /> Copy Invite Link
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Interactive Registration Form */}
        <div className="register-form-box">
          {token ? (
            <div className="text-center py-6">
              <h3 className="register-form-title text-emerald-400">You are logged in!</h3>
              <p className="register-form-desc mb-6">
                You already have an active session. Head to your dashboard to manage groups or invite friends.
              </p>
              <Link
                to="/dashboard"
                className="register-submit-btn inline-flex items-center justify-center gap-2"
              >
                Go To Dashboard <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h3 className="register-form-title">Create Free Account</h3>
              <p className="register-form-desc">
                Fill in your details below to get started immediately.
              </p>

              {(localError || error) && (
                <div className="register-error-banner">
                  {localError || error}
                </div>
              )}

              <div className="register-input-group">
                <label>Full Name</label>
                <div className="register-input-wrapper">
                  <User className="register-input-icon" />
                  <input
                    type="text"
                    className="register-input"
                    placeholder="e.g. Aisha Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Email Address</label>
                <div className="register-input-wrapper">
                  <Mail className="register-input-icon" />
                  <input
                    type="email"
                    className="register-input"
                    placeholder="aisha@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Password</label>
                <div className="register-input-wrapper">
                  <Lock className="register-input-icon" />
                  <input
                    type="password"
                    className="register-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="register-submit-btn">
                {loading ? 'Creating Account...' : 'Register & Start Splitting'}
              </button>

              <p className="text-center text-xs text-[#D7E2EA]/50 mt-4">
                Already have an account?{' '}
                <Link to="/login?mode=login" className="text-purple-400 underline hover:text-purple-300 font-semibold">
                  Sign In
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

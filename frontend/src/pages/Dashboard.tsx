import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import socketService from '../services/socket';
import { Plus, X, Sparkles } from 'lucide-react';
import './Dashboard.css';
import InstantBalances from '../components/InstantBalances';
import GroupPulse from '../components/GroupPulse';
import api from '../services/api';

const getGroupAccent = (name: string) => {
  const colors = [
    { accent: "#e5d8a6", glow: "rgba(229, 216, 166, 0.15)", border: "rgba(229, 216, 166, 0.25)" },
    { accent: "#dfc888", glow: "rgba(223, 200, 136, 0.15)", border: "rgba(223, 200, 136, 0.25)" },
    { accent: "#c2a35d", glow: "rgba(194, 163, 93, 0.15)", border: "rgba(194, 163, 93, 0.25)" },
    { accent: "#34e7b4", glow: "rgba(52, 231, 180, 0.15)", border: "rgba(52, 231, 180, 0.25)" },
    { accent: "#ff7a86", glow: "rgba(255, 122, 134, 0.15)", border: "rgba(255, 122, 134, 0.25)" }
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

export default function Dashboard() {
  const { user, logout, groups, fetchGroups, createGroup, loading, token, welcomeMessage, setWelcomeMessage } = useAppStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [hoveredGroupId, setHoveredGroupId] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedGroupDetail, setSelectedGroupDetail] = useState<any | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [copiedUserEmail, setCopiedUserEmail] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const justSignedUp = localStorage.getItem('equisplit_just_signed_up');
    if (justSignedUp === 'true' || welcomeMessage) {
      setShowWelcomeModal(true);
    }
  }, [welcomeMessage]);

  const handleCloseWelcomeModal = () => {
    setShowWelcomeModal(false);
    setWelcomeMessage(null);
    localStorage.removeItem('equisplit_just_signed_up');
  };

  const handleCopyUserEmail = () => {
    if (user?.email) {
      navigator.clipboard.writeText(user.email);
      setCopiedUserEmail(true);
      setTimeout(() => setCopiedUserEmail(false), 2500);
    }
  };

  useEffect(() => {
    fetchGroups();
    socketService.on('group_updated', () => fetchGroups());
    return () => { socketService.off('group_updated'); };
  }, [fetchGroups]);

  useEffect(() => {
    if (groups.length > 0 && !selectedGroupId) {
      setSelectedGroupId(groups[0].id);
    }
  }, [groups, selectedGroupId]);

  useEffect(() => {
    if (!selectedGroupId) return;

    let isMounted = true;
    setDetailLoading(true);
    
    api.get(`/groups/${selectedGroupId}`)
      .then(res => {
        if (isMounted) {
          setSelectedGroupDetail(res.data);
        }
      })
      .catch(err => {
        console.error("Failed to fetch group details for dashboard widget:", err);
      })
      .finally(() => {
        if (isMounted) {
          setDetailLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedGroupId]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) { setModalError('Group name is required.'); return; }
    setCreateLoading(true);
    setModalError(null);
    try {
      await createGroup(groupName.trim());
      setShowCreateModal(false);
      setGroupName('');
    } catch (err: any) {
      setModalError(err.response?.data?.error || 'Failed to create group.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsSpinning(true);
    await fetchGroups();
    setTimeout(() => setIsSpinning(false), 600);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width * 100)}%`);
    card.style.setProperty('--my', `${((e.clientY - r.top) / r.height * 100)}%`);
  };

  const totalOwed = groups.filter(g => g.userBalance > 0).reduce((s, g) => s + g.userBalance, 0);
  const totalOwe  = groups.filter(g => g.userBalance < 0).reduce((s, g) => s + Math.abs(g.userBalance), 0);
  const netBalance = totalOwed - totalOwe;

  const getInitials = (name?: string) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="dashboard-container">
      {/* Background blobs and grain overlay */}
      <div className="aurora">
        <span className="b1"></span>
        <span className="b2"></span>
        <span className="b3"></span>
      </div>
      <div className="grain"></div>

      <div className="wrap">
        {/* Header */}
        <header>
          <Link to="/" className="brand hover:opacity-90 transition-opacity" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="brand-mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 3v2M16 3v2M4 8h16M6 21h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z"/>
                <path d="M9 13h6M9 17h4"/>
              </svg>
            </div>
            <div className="brand-name">ledger<span>.</span></div>
          </Link>
          <div className="header-right">
            <button 
              onClick={handleRefresh} 
              className={`icon-btn ${isSpinning ? 'spinning' : ''}`} 
              aria-label="Refresh" 
              title="Refresh"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"/>
              </svg>
            </button>
            <div className="user-chip">
              <div className="avatar">{getInitials(user?.name)}</div>
              <span className="user-name">{user?.name || 'Sandeep Sawant'}</span>
            </div>
            <button 
              onClick={() => { logout(); navigate('/login'); }} 
              className="icon-btn" 
              aria-label="Log out" 
              title="Log out"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
              </svg>
            </button>
          </div>
        </header>

        <div className="dashboard-layout">
          {/* MAIN COLUMN */}
          <div className="dashboard-main">
            {/* Hero greeting */}
            <div className="hero">
              <div>
                <p className="eyebrow">Welcome back, {user?.name?.split(' ')[0] || 'Sandeep'}</p>
                <h1 className="title">Your overview</h1>
              </div>
              <svg className="coin" viewBox="0 0 48 48" fill="none">
                <defs>
                  <linearGradient id="coinGrad" x1="0" y1="0" x2="48" y2="48">
                    <stop offset="0%" stop-color="#e5d8a6"/>
                    <stop offset="100%" stop-color="#c2a35d"/>
                  </linearGradient>
                </defs>
                <circle cx="24" cy="24" r="21" fill="url(#coinGrad)" opacity="0.9"/>
                <circle cx="24" cy="24" r="21" stroke="white" strokeOpacity="0.25" strokeWidth="1.5"/>
                <text x="24" y="30" text-anchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="18" fill="white" fontWeight="600">$</text>
              </svg>
            </div>

            {/* Dynamic Balance Cards */}
            <div className="cards">
              {/* Net balance */}
              <div className="card neutral" onPointerMove={handlePointerMove}>
                <div className="card-top">
                  <span className="card-label">Net balance</span>
                  <div className="trend">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      {netBalance >= 0 ? (
                        <path d="M12 19V5M5 12l7-7 7 7"/>
                      ) : (
                        <path d="M12 5v14M5 12l7 7 7-7"/>
                      )}
                    </svg>
                  </div>
                </div>
                <div className="card-amount">
                  {netBalance >= 0 ? '+' : '-'}${Math.abs(netBalance).toFixed(2)}
                </div>
                <div className="card-sub">
                  {netBalance > 0 ? 'You are owed overall' : netBalance < 0 ? 'You owe overall' : 'All settled up'}
                </div>
              </div>

              {/* Owed to you */}
              <div className="card credit" onPointerMove={handlePointerMove}>
                <div className="card-top">
                  <span className="card-label">Owed to you</span>
                  <div className="trend">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 7 7 17M8 7h9v9"/>
                    </svg>
                  </div>
                </div>
                <div className="card-amount">${totalOwed.toFixed(2)}</div>
                <div className="card-sub">Credits from splitting</div>
              </div>

              {/* You owe */}
              <div className="card debit" onPointerMove={handlePointerMove}>
                <div className="card-top">
                  <span className="card-label">You owe</span>
                  <div className="trend">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M7 17 17 7M16 17H7V8"/>
                    </svg>
                  </div>
                </div>
                <div className="card-amount">${totalOwe.toFixed(2)}</div>
                <div className="card-sub">Outstanding to friends</div>
              </div>
            </div>

            {/* Live Balances Widget */}
            {groups.length > 0 && selectedGroupId && selectedGroupDetail && (
              <div className="my-8 max-w-xl mx-auto">
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-xs uppercase tracking-wider font-semibold text-zinc-500 font-display">Live Balances Select:</span>
                  <select
                    value={selectedGroupId || ''}
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500 transition-all font-display cursor-pointer"
                  >
                    {groups.map(g => (
                      <option key={g.id} value={g.id} className="bg-[#0a0a0f] text-white">
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
                {detailLoading ? (
                  <div className="bg-[#0a0a0f] rounded-2xl p-6 border border-white/[0.08] flex items-center justify-center min-h-[150px]">
                    <div className="w-6 h-6 border-2 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <InstantBalances
                    groupId={selectedGroupId}
                    groupName={selectedGroupDetail.group.name}
                    socketUrl="http://localhost:5050"
                    authToken={token || ''}
                    initialNetBalance={selectedGroupDetail.balances[user?.id || ''] || 0}
                    initialMembers={selectedGroupDetail.members
                      .filter((m: any) => m.id !== user?.id)
                      .map((m: any) => {
                        const nameParts = m.name.split(' ');
                        const initials = nameParts.length >= 2
                          ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
                          : m.name.slice(0, 2).toUpperCase();

                        let amount = 0;
                        const paymentOwedToMe = selectedGroupDetail.simplifiedPayments.find((p: any) => p.from === m.id && p.to === user?.id);
                        const paymentIOwe = selectedGroupDetail.simplifiedPayments.find((p: any) => p.from === user?.id && p.to === m.id);
                        
                        if (paymentOwedToMe) {
                          amount = paymentOwedToMe.amount;
                        } else if (paymentIOwe) {
                          amount = -paymentIOwe.amount;
                        }

                        return {
                          id: m.id,
                          name: m.name,
                          initials,
                          amount
                        };
                      })
                    }
                  />
                )}
              </div>
            )}

            {/* Groups header */}
            <div className="section-head">
              <div className="section-title-row">
                <h2 className="section-title">Your groups</h2>
                <span className="count-badge">{groups.length}</span>
              </div>
              <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
                New group
              </button>
            </div>

            {/* Groups grid / list states */}
            {loading && groups.length === 0 ? (
              <div className="loading-container">
                <div className="spinner" />
                <p className="text-zinc-500 text-sm">Loading your groups…</p>
              </div>
            ) : groups.length === 0 ? (
              /* Empty state */
              <div className="empty">
                <svg className="ants" preserveAspectRatio="none">
                  <rect x="1" y="1" width="calc(100% - 2px)" height="calc(100% - 2px)" rx="20" ry="20"/>
                </svg>
                <div className="empty-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <h3>No groups yet</h3>
                <p>Create your first group to start splitting bills with friends.</p>
                <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14M5 12h14"/>
                  </svg>
                  Create your first group
                </button>
              </div>
            ) : (
              /* Groups present list */
              <div className="groups-grid">
                {groups.map((group) => {
                  const isPositive = group.userBalance > 0;
                  const isNegative = group.userBalance < 0;
                  const balanceText = isPositive
                    ? `Owed $${group.userBalance.toFixed(2)}`
                    : isNegative
                    ? `Owes $${Math.abs(group.userBalance).toFixed(2)}`
                    : 'Settled';
                  const balanceClass = isPositive ? 'credit' : isNegative ? 'debit' : 'neutral';
                  const theme = getGroupAccent(group.name);

                  return (
                    <div
                      key={group.id}
                      onClick={() => navigate(`/groups/${group.id}`)}
                      onPointerMove={handlePointerMove}
                      onMouseEnter={() => setHoveredGroupId(group.id)}
                      onMouseLeave={() => setHoveredGroupId(null)}
                      className="group-card"
                      style={{
                        borderColor: hoveredGroupId === group.id ? theme.accent : 'rgba(255, 255, 255, 0.09)',
                        boxShadow: hoveredGroupId === group.id ? `0 12px 30px -10px ${theme.glow}, inset 0 0 0 1px ${theme.border}` : 'none'
                      }}
                    >
                      <div className="glow-blob" style={{ background: theme.accent }} />

                      <div className="group-card-top">
                        <h3 className="group-name" style={{ color: hoveredGroupId === group.id ? theme.accent : '#ffffff' }}>
                          {group.name}
                        </h3>
                        <span className="group-date">
                          Created {new Date(group.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>

                      <div className="group-card-bottom">
                        <div className="group-members-row">
                          <div className="avatar-stack">
                            {group.members?.slice(0, 4).map((member: any, idx: number) => (
                              <img
                                key={member.id || idx}
                                src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${member.name}`}
                                alt={member.name}
                                title={member.name}
                              />
                            ))}
                            {(group.members?.length || 0) > 4 && (
                              <div className="stack-more">
                                +{group.members.length - 4}
                              </div>
                            )}
                          </div>
                          <span className="members-count">{group.memberCount} members</span>
                        </div>

                        <div className="group-status-row">
                          <span className={`group-balance-badge ${balanceClass}`}>
                            {balanceText}
                          </span>
                          <div className="arrow-btn">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ width: '13px', height: '13px' }}>
                              <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SIDEBAR COLUMN: GROUP PULSE */}
          <div className="dashboard-sidebar">
            <GroupPulse
              userInitials={getInitials(user?.name)}
              liveGroupsCount={groups.length || 3}
            />
          </div>
        </div>
      </div>

      {/* Create Group Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={(e) => { if (e.target === e.currentTarget) { setShowCreateModal(false); setGroupName(''); setModalError(null); } }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: 'spring', damping: 22, stiffness: 240 }}
              className="modal-box"
            >
              <button
                onClick={() => { setShowCreateModal(false); setGroupName(''); setModalError(null); }}
                className="modal-close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="modal-header">
                <div className="modal-icon">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="modal-title">Create Group</h3>
                  <p className="modal-subtitle">Start splitting bills together</p>
                </div>
              </div>

              {modalError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleCreateGroup} className="modal-form">
                <div className="input-group">
                  <label className="input-label">
                    Group Name
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="e.g. Summer Trip, Roommates…"
                    className="input-field"
                  />
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    onClick={() => { setShowCreateModal(false); setGroupName(''); setModalError(null); }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createLoading}
                    className="btn-primary-gradient"
                  >
                    {createLoading
                      ? <div className="spinner" style={{ width: '16px', height: '16px', margin: 0 }} />
                      : <><Plus className="w-3.5 h-3.5" /><span>Create</span></>
                    }
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Welcome Modal for New Signups */}
      <AnimatePresence>
        {showWelcomeModal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseWelcomeModal}
          >
            <motion.div
              className="modal-card max-w-lg text-center p-8 relative overflow-hidden"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-16 h-16 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center mx-auto mb-5 text-purple-400 shadow-lg shadow-purple-500/10">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>

              <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">
                Welcome to EquiSplit! 🎉
              </h3>
              <p className="text-sm text-[#9498a3] mb-6 leading-relaxed">
                Hey <strong className="text-white">{user?.name || 'there'}</strong>! Your account is active & ready. Here's how to get started:
              </p>

              <div className="bg-[#141517] border border-white/10 rounded-2xl p-4 text-left mb-6 space-y-3">
                <div className="flex items-start gap-3 text-xs text-[#D7E2EA]">
                  <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0 font-bold">1</div>
                  <p><strong className="text-white">Create a Group:</strong> Start a group for your trip, apartment rent, or dinner expenses.</p>
                </div>
                <div className="flex items-start gap-3 text-xs text-[#D7E2EA]">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 font-bold">2</div>
                  <p><strong className="text-white">Add Your Friends:</strong> Share your email so your friends can add you directly to their groups!</p>
                </div>
              </div>

              {user?.email && (
                <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-3 mb-6">
                  <span className="text-xs text-gray-300 truncate font-mono">{user.email}</span>
                  <button
                    type="button"
                    onClick={handleCopyUserEmail}
                    className="text-xs bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border border-purple-500/40 px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap"
                  >
                    {copiedUserEmail ? '✓ Copied Email' : 'Copy Email'}
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => {
                    handleCloseWelcomeModal();
                    setShowCreateModal(true);
                  }}
                  className="px-6 py-3.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 active:scale-95 transition-all"
                >
                  + Create First Group
                </button>
                <button
                  onClick={handleCloseWelcomeModal}
                  className="px-6 py-3.5 rounded-full bg-white/10 text-gray-300 font-bold text-xs uppercase tracking-wider hover:bg-white/20 active:scale-95 transition-all"
                >
                  Explore Dashboard
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


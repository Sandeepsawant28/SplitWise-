import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import socketService from '../services/socket';
import { Plus, LogOut, Users, TrendingUp, TrendingDown, RefreshCw, Split, Wallet } from 'lucide-react';

export default function Dashboard() {
  const { user, logout, groups, fetchGroups, createGroup, loading } = useAppStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchGroups();

    // Listen for updates from Socket.io to refresh dashboard in real-time
    socketService.on('group_updated', () => {
      console.log('Real-time update received: Refreshing groups list');
      fetchGroups();
    });

    return () => {
      socketService.off('group_updated');
    };
  }, [fetchGroups]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setModalError('Group name is required.');
      return;
    }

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

  // Calculate overall statistics
  const totalOwed = groups
    .filter(g => g.userBalance > 0)
    .reduce((sum, g) => sum + g.userBalance, 0);

  const totalOwe = groups
    .filter(g => g.userBalance < 0)
    .reduce((sum, g) => sum + Math.abs(g.userBalance), 0);

  const netBalance = totalOwed - totalOwe;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#0d0b14] text-[#ffffff] pb-12 bg-grid">
      {/* Navbar */}
      <nav className="border-b border-white/5 bg-[#0a0a0f]/60 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity">
            <div className="p-2.5 bg-purple-500/15 border border-purple-500/30 rounded-xl text-purple-400 shadow-lg shadow-purple-500/5">
              <Split className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight text-white">SplitWise</span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-white/5 border border-white/5 rounded-2xl py-1.5 pl-3 pr-4">
              <img
                src={user?.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user?.name}`}
                alt={user?.name}
                className="w-7 h-7 rounded-full border border-purple-400/25 bg-zinc-950"
              />
              <span className="text-xs font-semibold text-zinc-300 hidden sm:inline">{user?.name}</span>
            </div>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-all duration-200 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 mt-8">
        
        {/* Quick statistics banner */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {/* Card: Net Balance */}
          <div className="glassmorphism rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between group hover:border-purple-500/30 transition-colors h-40">
            <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Net Balance Summary</div>
            <div>
              <div className={`text-4xl font-semibold ${netBalance >= 0 ? 'text-positive' : 'text-negative'}`}>
                {netBalance >= 0 ? '+' : '-'}${Math.abs(netBalance).toFixed(2)}
              </div>
              <p className="text-zinc-400 text-xs mt-1.5">
                {netBalance > 0 ? 'Overall, you are owed money' : netBalance < 0 ? 'Overall, you owe money' : 'You are completely settled up!'}
              </p>
            </div>
            <div className="absolute right-6 bottom-6 p-2.5 bg-purple-500/10 rounded-2xl border border-purple-500/20 text-purple-400">
              <Wallet className="w-5 h-5" />
            </div>
          </div>

          {/* Card: Total You Are Owed */}
          <div className="glassmorphism rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between group hover:border-purple-500/30 transition-colors h-40">
            <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Total You Are Owed</div>
            <div>
              <div className="text-4xl font-semibold text-positive">${totalOwed.toFixed(2)}</div>
              <p className="text-zinc-400 text-xs mt-1.5">Accumulated credits from splitting expenses.</p>
            </div>
            <div className="absolute right-6 bottom-6 p-2.5 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-positive">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          {/* Card: Total You Owe */}
          <div className="glassmorphism rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between group hover:border-purple-500/30 transition-colors h-40">
            <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Total You Owe</div>
            <div>
              <div className="text-4xl font-semibold text-negative">${totalOwe.toFixed(2)}</div>
              <p className="text-zinc-400 text-xs mt-1.5">Accumulated balances to pay back to friends.</p>
            </div>
            <div className="absolute right-6 bottom-6 p-2.5 bg-rose-500/10 rounded-2xl border border-rose-500/20 text-negative">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
        </section>

        {/* Groups Area Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white font-display">Your Groups</h2>
            <button 
              onClick={() => fetchGroups()}
              className="p-1 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              title="Refresh groups"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 text-white font-bold py-2.5 px-5 rounded-xl shadow-lg shadow-purple-500/15 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center gap-1.5 text-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Group</span>
          </button>
        </div>

        {/* Groups Grid */}
        {loading && groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-8 h-8 border-3 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4"></div>
            <p className="text-zinc-400 text-sm">Loading your groups...</p>
          </div>
        ) : groups.length === 0 ? (
          <div className="glassmorphism rounded-3xl p-12 text-center max-w-xl mx-auto mt-6">
            <Users className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">No Groups Yet</h3>
            <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
              Create a group to start splitting bills and tracking balances with your friends.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 text-white font-bold py-2.5 px-6 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Create Your First Group</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => {
              const balanceText = group.userBalance > 0 
                ? `Owes you $${group.userBalance.toFixed(2)}`
                : group.userBalance < 0 
                ? `You owe $${Math.abs(group.userBalance).toFixed(2)}`
                : 'Settled up';
              
              const balanceColor = group.userBalance > 0
                ? 'text-positive bg-positive/10 border-positive/20'
                : group.userBalance < 0
                ? 'text-negative bg-negative/10 border-negative/20'
                : 'text-zinc-400 bg-zinc-800/40 border-zinc-700/30';

              return (
                <div
                  key={group.id}
                  onClick={() => navigate(`/groups/${group.id}`)}
                  className="glassmorphism rounded-3xl p-6 cursor-pointer hover:border-purple-500/35 hover:-translate-y-1 shadow-lg hover:shadow-purple-500/5 transition-all duration-300 flex flex-col justify-between h-56 relative group"
                >
                  <div>
                    {/* Header */}
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="font-bold text-lg text-white group-hover:text-purple-400 transition-colors line-clamp-1 font-display">
                        {group.name}
                      </h3>
                    </div>
                  </div>

                  <div>
                    {/* Member Avatars */}
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex -space-x-2">
                        {group.members.slice(0, 4).map((member, index) => (
                          <img
                            key={member.id || index}
                            src={member.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${member.name}`}
                            alt={member.name}
                            className="w-6 h-6 rounded-full border border-[#0d0b14] bg-zinc-800"
                            title={member.name}
                          />
                        ))}
                        {group.members.length > 4 && (
                          <div className="w-6 h-6 rounded-full border border-[#0d0b14] bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-300">
                            +{group.members.length - 4}
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-500 font-semibold">{group.memberCount} members</span>
                    </div>

                    {/* Status Badge */}
                    <div className="flex justify-between items-center">
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${balanceColor}`}>
                        {balanceText}
                      </div>
                      <span className="text-[10px] text-zinc-500 font-medium font-mono-num">
                        {new Date(group.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glassmorphism rounded-3xl w-full max-w-md p-8 shadow-2xl relative animate-scale-in">
            <h3 className="text-xl font-bold text-white mb-6">Create New Group</h3>
            
            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateGroup} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                  Group Name
                </label>
                <input
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g., Summer Trip, Roommates"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all duration-200 text-sm"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setGroupName('');
                    setModalError(null);
                  }}
                  className="flex-1 bg-white/5 hover:bg-white/10 border border-white/5 text-white font-semibold py-2.5 rounded-xl transition-all duration-200 text-sm cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-purple-500/15 transition-all duration-200 flex items-center justify-center gap-1.5 text-sm cursor-pointer"
                >
                  {createLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <span>Create</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

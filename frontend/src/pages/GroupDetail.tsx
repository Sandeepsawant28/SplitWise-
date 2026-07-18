import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import socketService from '../services/socket';
import { ArrowLeft, UserPlus, CreditCard, DollarSign, Trash2, Calendar, Users, List, RefreshCw, Split } from 'lucide-react';
import AddExpense from './AddExpense';
import Settlement from './Settlement';

export default function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    currentGroup, 
    fetchGroupDetail, 
    addMember, 
    deleteExpense, 
    user, 
    loading 
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'expenses' | 'balances' | 'settlements'>('expenses');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberError, setMemberError] = useState<string | null>(null);
  
  // Modals
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showSettle, setShowSettle] = useState(false);
  const [settlementPreFill, setSettlementPreFill] = useState<{ fromUserId: string; toUserId: string; amount: number } | undefined>(undefined);

  useEffect(() => {
    if (id) {
      fetchGroupDetail(id);

      // Listen for socket events to refresh group data in real-time
      socketService.on('group_updated', () => {
        console.log('Real-time group update received: refreshing details');
        fetchGroupDetail(id);
      });
    }

    return () => {
      socketService.off('group_updated');
      if (id) {
        socketService.leaveGroup(id);
      }
    };
  }, [id, fetchGroupDetail]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !memberEmail.trim()) return;

    setMemberLoading(true);
    setMemberError(null);
    try {
      await addMember(id, memberEmail.trim());
      setMemberEmail('');
    } catch (err: any) {
      setMemberError(err.response?.data?.error || 'Failed to add member.');
    } finally {
      setMemberLoading(false);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!id) return;
    if (confirm('Are you sure you want to delete this expense?')) {
      try {
        await deleteExpense(id, expenseId);
      } catch (err) {
        alert('Failed to delete expense.');
      }
    }
  };

  const handleQuickSettle = (fromId: string, toId: string, amount: number) => {
    setSettlementPreFill({ fromUserId: fromId, toUserId: toId, amount });
    setShowSettle(true);
  };

  if (loading && !currentGroup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#0d0b14] flex flex-col items-center justify-center text-zinc-300">
        <div className="w-8 h-8 border-3 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4"></div>
        <p className="text-sm">Loading group details...</p>
      </div>
    );
  }

  if (!currentGroup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#0d0b14] flex flex-col items-center justify-center text-zinc-300 p-4">
        <p className="mb-4">Group not found or you do not have permission to view it.</p>
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 bg-purple-500 text-white py-3.5 px-6.5 rounded-xl text-sm cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const { group, members, expenses, settlements, balances, simplifiedPayments } = currentGroup;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#0d0b14] text-zinc-100 pb-12 bg-grid">
      {/* Header Banner */}
      <header className="border-b border-white/5 bg-[#0a0a0f]/60 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity" title="Go to Main Home Page">
              <div className="p-2 bg-purple-500/15 border border-purple-500/30 rounded-xl text-purple-400">
                <Split className="w-4 h-4" strokeWidth={2.5} />
              </div>
              <span className="font-display font-extrabold text-base tracking-tight text-white hidden sm:inline">SplitWise</span>
            </Link>
            <div className="w-[1px] h-6 bg-white/10 hidden sm:block"></div>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-zinc-300 hover:text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => {
                setSettlementPreFill(undefined);
                setShowSettle(true);
              }}
              className="bg-white/5 hover:bg-white/10 text-white font-semibold py-3.5 px-6.5 rounded-xl text-sm transition-colors border border-white/10 cursor-pointer"
            >
              Settle Up
            </button>
            <button
              onClick={() => setShowAddExpense(true)}
              className="bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 text-white font-bold py-3.5 px-6.5 rounded-xl text-sm transition-colors shadow-lg shadow-purple-500/15 cursor-pointer"
            >
              Add Expense
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-6 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Info & Member Management */}
        <section className="space-y-6 lg:col-span-1">
          {/* Group Details Card */}
          <div className="glassmorphism rounded-3xl p-6">
            <h1 className="text-2xl font-extrabold text-white mb-2 font-display">{group.name}</h1>
            
            <div className="flex items-center gap-2 mt-4 text-xs font-semibold text-purple-400">
              <Users className="w-4 h-4" />
              <span>{members.length} Members active</span>
            </div>
          </div>

          {/* Add Members Card */}
          <div className="glassmorphism rounded-3xl p-6">
            <h3 className="font-bold text-white mb-3 text-sm flex items-center gap-1.5 font-display">
              <UserPlus className="w-4 h-4 text-purple-400" />
              Add Group Members
            </h3>
            
            {memberError && (
              <div className="mb-3 p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[11px]">
                {memberError}
              </div>
            )}

            <form onSubmit={handleAddMember} className="flex gap-2">
              <input
                type="email"
                required
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="friend@email.com"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all duration-200 text-xs"
              />
              <button
                type="submit"
                disabled={memberLoading}
                className="bg-purple-500 hover:bg-purple-600 text-white font-semibold px-5 py-3 rounded-xl text-xs transition-colors cursor-pointer"
              >
                {memberLoading ? '...' : 'Add'}
              </button>
            </form>

            <div className="mt-6 space-y-2">
              <span className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Member Roster</span>
              {members.map((member) => (
                <div key={member.id} className="flex items-center gap-3 py-1.5">
                  <img
                    src={member.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${member.name}`}
                    alt={member.name}
                    className="w-7 h-7 rounded-full bg-zinc-800 border border-white/5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white truncate">{member.name}</div>
                    <div className="text-[10px] text-zinc-500 truncate">{member.email}</div>
                  </div>
                  {member.id === user?.id && (
                    <span className="text-[9px] font-bold bg-white/10 border border-white/15 px-1.5 py-0.5 rounded text-zinc-300">You</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Side: Navigation Tabs & Feed Lists */}
        <section className="lg:col-span-2 space-y-6">
          {/* Tab Navigation */}
          <div className="flex bg-[#0d0b14]/50 border border-white/5 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab('expenses')}
              className={`flex-1 py-4 px-6 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'expenses'
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <List className="w-4 h-4" />
              Expenses Feed
            </button>
            
            <button
              onClick={() => setActiveTab('balances')}
              className={`flex-1 py-4 px-6 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'balances'
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              Group Balances
            </button>
            
            <button
              onClick={() => setActiveTab('settlements')}
              className={`flex-1 py-4 px-6 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'settlements'
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/10'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              Settle Debts
            </button>
          </div>

          {/* Active Tab Screen */}
          <div className="glassmorphism rounded-3xl p-6 min-h-[380px]">
            {/* TAB 1: EXPENSES FEED */}
            {activeTab === 'expenses' && (
              <div className="space-y-4">
                <h3 className="font-bold text-white text-base mb-4 font-display">Expenses Log</h3>
                
                {expenses.length === 0 ? (
                  <div className="text-center py-16 text-zinc-500">
                    <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No expenses recorded yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {expenses.map((expense) => {
                      const userSplit = expense.splits.find(s => s.userId === user?.id);
                      const userOwed = userSplit ? userSplit.amountOwed : 0;
                      const wasPaidByUser = expense.paidById === user?.id;

                      return (
                        <div
                          key={expense.id}
                          className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-purple-500/20 transition-colors"
                        >
                          <div className="flex items-start gap-4">
                            <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl mt-1">
                              <DollarSign className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-white text-sm font-display">{expense.description}</h4>
                              <div className="flex items-center gap-2 text-[10px] text-zinc-500 mt-1">
                                <span className="font-medium text-zinc-300">Paid by {expense.paidBy.name}</span>
                                <span>•</span>
                                <Calendar className="w-3 h-3 text-zinc-600" />
                                <span className="font-mono-num">{new Date(expense.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="font-extrabold text-sm text-white font-mono-num">${expense.amount.toFixed(2)}</div>
                              <div className={`text-[10px] font-semibold mt-0.5 ${
                                wasPaidByUser 
                                  ? 'text-emerald-400' 
                                  : userOwed > 0 
                                  ? 'text-rose-400' 
                                  : 'text-zinc-500'
                              }`}>
                                {wasPaidByUser 
                                  ? `You lent $${(expense.amount - userOwed).toFixed(2)}`
                                  : userOwed > 0 
                                  ? `You owe $${userOwed.toFixed(2)}` 
                                  : 'Not involved'}
                              </div>
                            </div>

                            {/* Delete Option */}
                            {(wasPaidByUser || user?.id === expense.paidById) && (
                              <button
                                onClick={() => handleDeleteExpense(expense.id)}
                                className="p-1.5 hover:bg-rose-500/15 text-zinc-500 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                                title="Delete expense"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: GROUP BALANCES */}
            {activeTab === 'balances' && (
              <div className="space-y-4">
                <h3 className="font-bold text-white text-base mb-4 font-display">Detailed Balance Sheet</h3>
                <div className="divide-y divide-white/5">
                  {members.map((member) => {
                    const balance = balances[member.id] || 0;
                    const isOwed = balance > 0;
                    const isOwe = balance < 0;

                    return (
                      <div key={member.id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-3">
                          <img
                            src={member.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${member.name}`}
                            alt={member.name}
                            className="w-8 h-8 rounded-full bg-zinc-800 border border-white/5"
                          />
                          <div>
                            <span className="text-xs font-semibold text-white font-display">
                              {member.name} {member.id === user?.id && <span className="text-zinc-500 font-normal">(You)</span>}
                            </span>
                            <span className="block text-[10px] text-zinc-500 truncate max-w-[180px]">{member.email}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className={`text-sm font-extrabold font-mono-num ${
                            isOwed ? 'text-emerald-400' : isOwe ? 'text-rose-400' : 'text-zinc-400'
                          }`}>
                            {isOwed ? '+' : ''}${balance.toFixed(2)}
                          </div>
                          <span className="text-[10px] text-zinc-500">
                            {isOwed ? 'is owed' : isOwe ? 'owes money' : 'settled up'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: SIMPLIFIED SETTLEMENTS */}
            {activeTab === 'settlements' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-white text-base font-display">Simplified Settlements</h3>
                  <span className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Optimized
                  </span>
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                  This algorithm minimizes the total number of transactions needed to settle all debts in the group.
                </p>

                {simplifiedPayments.length === 0 ? (
                  <div className="text-center py-16 text-emerald-400">
                    <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-30 text-emerald-500" />
                    <p className="text-sm font-semibold">All debts are settled! Excellent!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {simplifiedPayments.map((payment, index) => {
                      const isRelevant = payment.from === user?.id || payment.to === user?.id;

                      return (
                        <div
                          key={index}
                          className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 ${
                            isRelevant 
                              ? 'bg-purple-500/5 border-purple-500/20 shadow-sm' 
                              : 'bg-white/5 border-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-3 text-xs">
                            <span className="font-bold text-white">{payment.fromName}</span>
                            <span className="text-zinc-500">pays</span>
                            <span className="font-bold text-white">{payment.toName}</span>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="font-black text-sm text-purple-400 font-mono-num">${payment.amount.toFixed(2)}</div>
                            <button
                              onClick={() => handleQuickSettle(payment.from, payment.to, payment.amount)}
                              className="px-5.5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-bold text-[10px] transition-colors cursor-pointer"
                            >
                              Settle
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Direct payment log ledger history */}
                {settlements.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-white/5">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Settlement History</h4>
                    <div className="space-y-2">
                      {settlements.map((s) => (
                        <div key={s.id} className="flex justify-between items-center py-2 text-xs">
                          <div className="text-zinc-400">
                            <span className="font-semibold text-white">{s.fromUser.name}</span> paid <span className="font-semibold text-white">{s.toUser.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-emerald-400 font-mono-num">${s.amount.toFixed(2)}</span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              s.status === 'SETTLED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                            }`}>{s.status}</span>
                            <span className="text-[9px] text-zinc-500 font-mono-num">{new Date(s.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Add Expense Modal */}
      {showAddExpense && (
        <AddExpense onClose={() => setShowAddExpense(false)} />
      )}

      {/* Settlement Modal */}
      {showSettle && (
        <Settlement 
          onClose={() => {
            setShowSettle(false);
            setSettlementPreFill(undefined);
          }} 
          preFill={settlementPreFill}
        />
      )}
    </div>
  );
}

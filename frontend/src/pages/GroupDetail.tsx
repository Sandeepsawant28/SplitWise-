import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import socketService from '../services/socket';
import { IconTrash } from "@tabler/icons-react";
import AddExpense from './AddExpense';
import Settlement from './Settlement';
import './GroupDetail.css';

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

  const [activeTab, setActiveTab] = useState<'feed' | 'balances' | 'settle'>('feed');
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

  const handleInvite = async () => {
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
      <div className="min-h-screen bg-[#0a0712] flex flex-col items-center justify-center text-zinc-300">
        <div className="w-8 h-8 border-3 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4"></div>
        <p className="text-sm">Loading group details...</p>
      </div>
    );
  }

  if (!currentGroup) {
    return (
      <div className="min-h-screen bg-[#0a0712] flex flex-col items-center justify-center text-zinc-300 p-4">
        <p className="mb-4">Group not found or you do not have permission to view it.</p>
        <button onClick={() => navigate('/dashboard')} className="btn primary">
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  const { group, members, expenses, settlements, balances, simplifiedPayments } = currentGroup;

  const getInitials = (name?: string) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="gdp-body">
      {/* Top nav */}
      <div className="nav">
        <div className="nav-left">
          <div className="logo">$</div>
          <div className="brand">ledger.</div>
          <button onClick={() => navigate('/dashboard')} className="crumb">
            ← Dashboard
          </button>
        </div>
        <div className="nav-right">
          <button
            onClick={() => {
              setSettlementPreFill(undefined);
              setShowSettle(true);
            }}
            className="btn"
          >
            <span>⇄</span> Settle up
          </button>
          <button onClick={() => setShowAddExpense(true)} className="btn primary">
            <span>+</span> Add expense
          </button>
          <div className="avatar">
            {getInitials(user?.name)}
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="header">
        <div>
          <div className="eyebrow">
            <span className="dot"></span> {members.length} MEMBERS ACTIVE
          </div>
          <h1>{group.name}</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          onClick={() => setActiveTab('feed')}
          className={`tab ${activeTab === 'feed' ? 'active' : ''}`}
        >
          Expenses feed
        </button>
        <button
          onClick={() => setActiveTab('balances')}
          className={`tab ${activeTab === 'balances' ? 'active' : ''}`}
        >
          Group balances
        </button>
        <button
          onClick={() => setActiveTab('settle')}
          className={`tab ${activeTab === 'settle' ? 'active' : ''}`}
        >
          Settle debts
        </button>
      </div>

      {/* Layout */}
      <div className="layout">
        {/* Left card: Sidebar roster */}
        <div className="card">
          <div className="panel-title">Add group members</div>
          {memberError && (
            <div className="mb-3 p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
              {memberError}
            </div>
          )}
          <div className="add-member">
            <input
              type="text"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleInvite()}
              placeholder="friend@email.com"
            />
            <button onClick={handleInvite} disabled={memberLoading}>
              {memberLoading ? '...' : 'Add'}
            </button>
          </div>

          <div className="panel-title">Member roster</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {members.map((m) => {
              const nameParts = m.name.split(' ');
              const initials = nameParts.length >= 2
                ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
                : m.name.slice(0, 2).toUpperCase();

              return (
                <div key={m.id} className="member">
                  <div className="avatar shadow-sm shadow-purple-500/10">{initials}</div>
                  <div className="member-info">
                    <div className="member-name">{m.name}</div>
                    <div className="member-email">{m.email}</div>
                  </div>
                  {m.id === user?.id && <div className="you-tag">You</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right card: Main feed tabs */}
        <div className="card">
          {/* Expenses feed */}
          {activeTab === 'feed' && (
            <>
              <div className="expenses-title">Expenses log</div>
              {expenses.length === 0 ? (
                <div className="empty">
                  <p>No expenses recorded yet.</p>
                  <button onClick={() => setShowAddExpense(true)} className="btn primary empty-btn">
                    <span>+</span> Add your first expense
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {expenses.map((expense: any) => {
                    const userSplit = expense.splits.find((s: any) => s.userId === user?.id);
                    const userOwed = userSplit ? userSplit.amountOwed : 0;
                    const wasPaidByUser = expense.paidById === user?.id;

                    const yourShare = wasPaidByUser ? (expense.amount - userOwed) : -userOwed;
                    const shareIsPositive = yourShare >= 0;

                    return (
                      <div key={expense.id} className="expense">
                        <div className="expense-icon">$</div>
                        <div className="expense-main">
                          <div className="expense-title">{expense.description}</div>
                          <div className="expense-meta">
                            <span>Paid by {expense.paidBy.name}</span>
                            <span>·</span>
                            <span>{new Date(expense.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="expense-amounts">
                          <div className="expense-total">${expense.amount.toFixed(2)}</div>
                          <div className={`expense-you ${shareIsPositive ? 'lent' : 'owe'}`}>
                            {shareIsPositive
                              ? `You lent $${yourShare.toFixed(2)}`
                              : `You owe $${Math.abs(yourShare).toFixed(2)}`}
                          </div>
                        </div>
                        {(wasPaidByUser || user?.id === expense.paidById) && (
                          <button
                            onClick={() => handleDeleteExpense(expense.id)}
                            className="expense-delete-btn"
                            title="Delete expense"
                          >
                            <IconTrash size={15} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Group balances sheet */}
          {activeTab === 'balances' && (
            <>
              <div className="expenses-title">Detailed Balance Sheet</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {members.map((member) => {
                  const balance = balances[member.id] || 0;
                  const isOwed = balance > 0;
                  const isOwe = balance < 0;

                  const nameParts = member.name.split(' ');
                  const initials = nameParts.length >= 2
                    ? (nameParts[0][0] + nameParts[1][0]).toUpperCase()
                    : member.name.slice(0, 2).toUpperCase();

                  return (
                    <div key={member.id} className="member" style={{ borderBottom: '1px solid var(--border)' }}>
                      <div className="avatar">{initials}</div>
                      <div className="member-info">
                        <div className="member-name">{member.name} {member.id === user?.id && <span style={{ color: 'var(--muted-2)', fontWeight: 'normal' }}>(You)</span>}</div>
                        <div className="member-email">{member.email}</div>
                      </div>
                      <div className="expense-amounts" style={{ marginLeft: 'auto' }}>
                        <div className="expense-total" style={{ color: isOwed ? 'var(--success)' : isOwe ? 'var(--danger)' : 'var(--muted)' }}>
                          {isOwed ? '+' : ''}${balance.toFixed(2)}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>
                          {isOwed ? 'is owed' : isOwe ? 'owes money' : 'settled up'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Settle debts feed */}
          {activeTab === 'settle' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div className="expenses-title" style={{ marginBottom: 0 }}>Simplified Settlements</div>
                  <span style={{ fontSize: '9px', fontWeight: 'bold', background: 'rgba(139,92,246,0.1)', color: 'var(--text)', border: '1px solid var(--border-strong)', padding: '2px 8px', borderRadius: '10px' }}>
                    OPTIMIZED
                  </span>
                </div>
                <p style={{ fontSize: '12.5px', color: 'var(--muted)', lineHeight: '1.5', marginBottom: '16px' }}>
                  This algorithm minimizes the total number of transactions needed to settle all debts in the group.
                </p>

                {simplifiedPayments.length === 0 ? (
                  <div className="empty">
                    <p style={{ color: 'var(--success)', fontWeight: 'bold' }}>All debts are settled! Excellent!</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {simplifiedPayments.map((payment, index) => {
                      const isRelevant = payment.from === user?.id || payment.to === user?.id;

                      return (
                        <div
                          key={index}
                          className="expense"
                          style={{
                            borderColor: isRelevant ? 'var(--border-strong)' : 'var(--border)',
                            background: isRelevant ? 'rgba(139,92,246,0.03)' : 'rgba(255,255,255,0.02)'
                          }}
                        >
                          <div className="expense-main">
                            <div className="expense-title" style={{ fontSize: '13.5px' }}>
                              <span style={{ fontWeight: '800' }}>{payment.fromName}</span> pays <span style={{ fontWeight: '800' }}>{payment.toName}</span>
                            </div>
                          </div>
                          <div className="expense-amounts" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div className="expense-total" style={{ color: 'var(--text)' }}>${payment.amount.toFixed(2)}</div>
                            <button
                              onClick={() => handleQuickSettle(payment.from, payment.to, payment.amount)}
                              className="btn primary"
                              style={{ padding: '6px 12px', fontSize: '11.5px' }}
                            >
                              Settle
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {settlements.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                  <div className="panel-title">Settlement History</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border)', padding: '16px', borderRadius: '12px' }}>
                    {settlements.map((s) => (
                      <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', marginBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)' }} className="member:last-child {border-bottom:none}">
                        <div style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                          <span style={{ fontWeight: '700', color: 'var(--text)' }}>{s.fromUser.name}</span> paid <span style={{ fontWeight: '700', color: 'var(--text)' }}>{s.toUser.name}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12.5px' }}>
                          <span style={{ fontWeight: '700', color: 'var(--success)', fontFamily: 'var(--font-mono)' }}>${s.amount.toFixed(2)}</span>
                          <span style={{ fontSize: '9px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '4px', background: s.status === 'SETTLED' ? 'rgba(52,211,153,0.1)' : 'rgba(251,189,35,0.1)', color: s.status === 'SETTLED' ? 'var(--success)' : '#fbbf24' }}>
                            {s.status}
                          </span>
                          <span style={{ fontSize: '10px', color: 'var(--muted-2)' }}>{new Date(s.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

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

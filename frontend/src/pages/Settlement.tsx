import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

interface SettlementProps {
  onClose: () => void;
  preFill?: {
    fromUserId: string;
    toUserId: string;
    amount: number;
  };
}

export default function Settlement({ onClose, preFill }: SettlementProps) {
  const { currentGroup, recordSettlement } = useAppStore();
  const members = currentGroup?.members || [];
  
  const currentUser = useAppStore.getState().user;

  const [fromId, setFromId] = useState(preFill?.fromUserId || currentUser?.id || '');
  const [toId, setToId] = useState(preFill?.toUserId || '');
  const [amountStr, setAmountStr] = useState(preFill?.amount ? preFill.amount.toString() : '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!toId && members.length > 0) {
      const otherUser = members.find(m => m.id !== fromId);
      if (otherUser) setToId(otherUser.id);
    }
  }, [members, fromId, toId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (fromId === toId) {
      setError('Sender and receiver cannot be the same person.');
      return;
    }
    if (!currentGroup?.group.id) return;

    setLoading(true);
    try {
      await recordSettlement(currentGroup.group.id, fromId, toId, amount);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to log payment.');
    } finally {
      setLoading(false);
    }
  };

  const getMemberName = (id: string) => members.find(m => m.id === id)?.name || 'Unknown';

  return (
    <div className="overlay open" style={{ zIndex: 100 }}>
      <div className="modal">
        <div className="modal-head">
          <h2>Log a Payment</h2>
          <button type="button" className="modal-close" onClick={onClose}>✕</button>
        </div>

        {error && (
          <div style={{ color: 'var(--danger)', fontSize: '13px', marginBottom: '14px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="transfer-bar">
            <div className="transfer-side">
              <div className="transfer-label">SENDER</div>
              <div className="transfer-name">{getMemberName(fromId)}</div>
            </div>
            <div className="transfer-arrow">→</div>
            <div className="transfer-side">
              <div className="transfer-label">RECIPIENT</div>
              <div className="transfer-name">{getMemberName(toId)}</div>
            </div>
          </div>

          <div className="row-2">
            <div>
              <label className="field-label">Who is paying?</label>
              <select 
                className="field"
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
              >
                {members.map(member => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Who receives?</label>
              <select 
                className="field"
                value={toId}
                onChange={(e) => setToId(e.target.value)}
              >
                {members.map(member => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>
          </div>

          <label className="field-label">Amount paid ($)</label>
          <div className="amount-field">
            <input 
              type="number" 
              step="0.01" 
              className="field" 
              placeholder="0.00"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn primary" disabled={loading}>
              {loading ? 'Logging...' : 'Log Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

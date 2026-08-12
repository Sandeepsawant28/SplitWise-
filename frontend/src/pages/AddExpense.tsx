import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

interface AddExpenseProps {
  onClose: () => void;
}

export default function AddExpense({ onClose }: AddExpenseProps) {
  const { currentGroup, addExpense } = useAppStore();
  const [description, setDescription] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [paidById, setPaidById] = useState(useAppStore.getState().user?.id || '');
  
  const members = currentGroup?.members || [];
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(
    members.map(m => m.id)
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleToggleMember = (userId: string) => {
    if (selectedMemberIds.includes(userId)) {
      if (selectedMemberIds.length > 1) {
        setSelectedMemberIds(selectedMemberIds.filter(id => id !== userId));
      }
    } else {
      setSelectedMemberIds([...selectedMemberIds, userId]);
    }
  };

  const handleSelectAll = () => setSelectedMemberIds(members.map(m => m.id));
  const handleSelectNone = () => {
    const defaultUser = paidById || members[0]?.id;
    if (defaultUser) setSelectedMemberIds([defaultUser]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amount = parseFloat(amountStr);
    if (!description.trim()) { setError('Please enter a description.'); return; }
    if (isNaN(amount) || amount <= 0) { setError('Please enter a valid positive amount.'); return; }
    if (selectedMemberIds.length === 0) { setError('At least one member must be selected.'); return; }
    if (!currentGroup?.group.id) return;

    setLoading(true);
    try {
      const splitShare = Math.round((amount / selectedMemberIds.length) * 100) / 100;
      let sum = 0;
      const splits = selectedMemberIds.map((userId, index) => {
        let owed = splitShare;
        if (index === selectedMemberIds.length - 1) {
          owed = Math.round((amount - sum) * 100) / 100;
        } else {
          sum += splitShare;
        }
        return { userId, amountOwed: owed };
      });

      await addExpense(currentGroup.group.id, description.trim(), amount, paidById, splits);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add expense.');
    } finally {
      setLoading(false);
    }
  };

  const amountVal = parseFloat(amountStr);
  const previewShare = !isNaN(amountVal) && amountVal > 0 && selectedMemberIds.length > 0
    ? (amountVal / selectedMemberIds.length).toFixed(2)
    : '0.00';

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

  return (
    <div className="overlay open" style={{ zIndex: 100 }}>
      <div className="modal">
        <div className="modal-head">
          <h2>Add Expense</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {error && (
          <div style={{ color: 'var(--danger)', fontSize: '13px', marginBottom: '14px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label className="field-label">Description</label>
          <input 
            type="text" 
            className="field" 
            placeholder="e.g., Dinner, Uber, Groceries"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <label className="field-label">Amount ($)</label>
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

          <label className="field-label">Paid by</label>
          <select 
            className="field"
            value={paidById}
            onChange={(e) => setPaidById(e.target.value)}
          >
            {members.map(member => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>

          <div className="split-head">
            <label className="field-label" style={{ margin: 0 }}>Split equally with:</label>
            <div className="split-actions">
              <span className="all" onClick={handleSelectAll}>All</span>
              <span onClick={handleSelectNone}>None</span>
            </div>
          </div>
          
          <div className="split-list" style={{ maxHeight: '160px', overflowY: 'auto' }}>
            {members.map(member => {
              const isChecked = selectedMemberIds.includes(member.id);
              return (
                <div 
                  key={member.id}
                  className={`split-chip ${!isChecked ? 'unchecked' : ''}`}
                  onClick={() => handleToggleMember(member.id)}
                >
                  <div className="avatar">{getInitials(member.name)}</div>
                  <div className="split-chip-name">{member.name}</div>
                  <input type="checkbox" checked={isChecked} readOnly />
                </div>
              );
            })}
          </div>

          <div className="split-summary">
            Split equally among <b>{selectedMemberIds.length}</b> people. Each owes: <span className="amt">${previewShare}</span>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" className="btn primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

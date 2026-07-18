import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { DollarSign, Check, X, ShieldAlert } from 'lucide-react';

interface AddExpenseProps {
  onClose: () => void;
}

export default function AddExpense({ onClose }: AddExpenseProps) {
  const { currentGroup, addExpense } = useAppStore();
  const [description, setDescription] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [paidById, setPaidById] = useState(useAppStore.getState().user?.id || '');
  
  // Member checkboxes: default to all members checked
  const members = currentGroup?.members || [];
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(
    members.map(m => m.id)
  );

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleToggleMember = (userId: string) => {
    if (selectedMemberIds.includes(userId)) {
      // Don't allow deselecting everyone
      if (selectedMemberIds.length > 1) {
        setSelectedMemberIds(selectedMemberIds.filter(id => id !== userId));
      }
    } else {
      setSelectedMemberIds([...selectedMemberIds, userId]);
    }
  };

  const handleSelectAll = () => {
    setSelectedMemberIds(members.map(m => m.id));
  };

  const handleSelectNone = () => {
    // Keep at least the payer or first member
    const defaultUser = paidById || members[0]?.id;
    if (defaultUser) {
      setSelectedMemberIds([defaultUser]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amount = parseFloat(amountStr);
    if (!description.trim()) {
      setError('Please enter a description.');
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (selectedMemberIds.length === 0) {
      setError('At least one member must be selected to split.');
      return;
    }
    if (!currentGroup?.group.id) return;

    setLoading(true);
    try {
      // Build splits array
      const splitShare = Math.round((amount / selectedMemberIds.length) * 100) / 100;
      
      // Handle rounding error on the last person
      let sum = 0;
      const splits = selectedMemberIds.map((userId, index) => {
        let owed = splitShare;
        if (index === selectedMemberIds.length - 1) {
          owed = Math.round((amount - sum) * 100) / 100;
        } else {
          sum += splitShare;
        }
        return {
          userId,
          amountOwed: owed,
        };
      });

      await addExpense(currentGroup.group.id, description.trim(), amount, paidById, splits);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add expense.');
    } finally {
      setLoading(false);
    }
  };

  // Preview split share in real-time
  const amountVal = parseFloat(amountStr);
  const previewShare = !isNaN(amountVal) && amountVal > 0 && selectedMemberIds.length > 0
    ? (amountVal / selectedMemberIds.length).toFixed(2)
    : '0.00';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glassmorphism rounded-3xl w-full max-w-lg p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-scale-in">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 p-1.5 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-white mb-6 font-display">Add Expense</h3>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
              Description
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Dinner, Uber, Groceries"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all duration-200 text-sm"
            />
          </div>

          <div>
            {/* Amount */}
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
              Amount ($)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <DollarSign className="w-4 h-4" />
              </div>
              <input
                type="number"
                step="0.01"
                required
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="0.00"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all duration-200 text-sm font-mono-num"
              />
            </div>
          </div>

          {/* Paid By Selection */}

          <div>
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
              Paid By
            </label>
            <select
              value={paidById}
              onChange={(e) => setPaidById(e.target.value)}
              className="w-full bg-[#0d0b14] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all duration-200 text-sm cursor-pointer"
            >
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          {/* Splitting checklist */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                Split Equally With:
              </label>
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-[10px] text-purple-400 font-bold hover:underline cursor-pointer"
                >
                  All
                </button>
                <span className="text-[10px] text-zinc-700">|</span>
                <button
                  type="button"
                  onClick={handleSelectNone}
                  className="text-[10px] text-zinc-500 font-bold hover:underline cursor-pointer"
                >
                  None
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-40 overflow-y-auto pr-1 border border-white/5 rounded-2xl p-3 bg-white/5">
              {members.map((member) => {
                const isChecked = selectedMemberIds.includes(member.id);
                return (
                  <div
                    key={member.id}
                    onClick={() => handleToggleMember(member.id)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                      isChecked
                        ? 'bg-purple-500/10 border-purple-500/35 text-purple-300 font-semibold'
                        : 'bg-white/0 border-white/5 text-zinc-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={member.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${member.name}`}
                        alt={member.name}
                        className="w-5 h-5 rounded-full"
                      />
                      <span className="text-xs truncate max-w-[120px] font-display">{member.name}</span>
                    </div>

                    <div className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                      isChecked ? 'bg-purple-500 border-purple-500 text-white' : 'border-white/20'
                    }`}>
                      {isChecked && <Check className="w-3 h-3" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Split summary preview */}
          {selectedMemberIds.length > 0 && (
            <div className="p-3.5 bg-purple-500/5 border border-purple-500/15 rounded-2xl text-center text-xs text-zinc-300">
              Split equally among <span className="font-bold text-white">{selectedMemberIds.length}</span> people. Each owes:{' '}
              <span className="font-extrabold text-sm text-purple-400 font-mono-num">${previewShare}</span>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-4 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-white/5 hover:bg-white/10 border border-white/5 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-purple-500/15 transition-all duration-200 flex items-center justify-center gap-1.5 text-sm cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span>Add Expense</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

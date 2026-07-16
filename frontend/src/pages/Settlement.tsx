import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { DollarSign, X, ShieldAlert, ArrowRight } from 'lucide-react';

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

  const [fromUserId, setFromUserId] = useState(preFill?.fromUserId || useAppStore.getState().user?.id || '');
  const [toUserId, setToUserId] = useState(preFill?.toUserId || '');
  const [amountStr, setAmountStr] = useState(preFill?.amount ? preFill.amount.toString() : '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Set a default recipient if none selected
  useEffect(() => {
    if (!toUserId && members.length > 0) {
      const defaultPayee = members.find(m => m.id !== fromUserId);
      if (defaultPayee) {
        setToUserId(defaultPayee.id);
      }
    }
  }, [fromUserId, members, toUserId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amount = parseFloat(amountStr);
    if (!fromUserId || !toUserId) {
      setError('Please select both sender and recipient.');
      return;
    }
    if (fromUserId === toUserId) {
      setError('Sender and recipient must be different members.');
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid positive payment amount.');
      return;
    }
    if (!currentGroup?.group.id) return;

    setLoading(true);
    try {
      await recordSettlement(currentGroup.group.id, fromUserId, toUserId, amount);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to record settlement.');
    } finally {
      setLoading(false);
    }
  };

  const getMemberName = (id: string) => {
    return members.find(m => m.id === id)?.name || 'Someone';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glassmorphism rounded-3xl w-full max-w-md p-8 shadow-2xl relative animate-scale-in">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 p-1.5 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-white mb-6 font-display">Log a Payment</h3>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Transfer Visualization */}
          <div className="flex items-center justify-center gap-4 bg-white/5 border border-white/5 p-4 rounded-2xl">
            <div className="text-center min-w-0 flex-1">
              <span className="block text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1.5">Sender</span>
              <span className="block text-xs text-white truncate font-semibold font-display">{getMemberName(fromUserId)}</span>
            </div>
            <div className="p-2 bg-purple-500/10 text-purple-400 rounded-full shrink-0">
              <ArrowRight className="w-4 h-4" />
            </div>
            <div className="text-center min-w-0 flex-1">
              <span className="block text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1.5">Recipient</span>
              <span className="block text-xs text-white truncate font-semibold font-display">{getMemberName(toUserId)}</span>
            </div>
          </div>

          {/* Payer + Payee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                Who is Paying?
              </label>
              <select
                value={fromUserId}
                onChange={(e) => setFromUserId(e.target.value)}
                className="w-full bg-[#0d0b14] border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-purple-500 text-xs cursor-pointer"
              >
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
                Who Receives?
              </label>
              <select
                value={toUserId}
                onChange={(e) => setToUserId(e.target.value)}
                className="w-full bg-[#0d0b14] border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-purple-500 text-xs cursor-pointer"
              >
                {members
                  .filter((m) => m.id !== fromUserId)
                  .map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">
              Amount Paid ($)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                <DollarSign className="w-3.5 h-3.5" />
              </div>
              <input
                type="number"
                step="0.01"
                required
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="0.00"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500 text-xs font-mono-num"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-white/5 hover:bg-white/10 border border-white/5 text-white font-semibold py-2.5 rounded-xl transition-all duration-200 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-purple-500/15 transition-all duration-200 flex items-center justify-center gap-1.5 text-xs cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span>Log Payment</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

// ---- Types -----------------------------------------------------------

interface MemberBalance {
  id: string;
  name: string;
  initials: string;
  amount: number; // positive = owes you, negative = you owe them, 0 = settled
}

interface BalanceUpdatePayload {
  groupId: string;
  netBalance: number;
  members: MemberBalance[];
  changedMemberId?: string; // who triggered this update, for the highlight animation
}

interface InstantBalancesProps {
  groupId: string;
  groupName: string;
  socketUrl: string; // e.g. process.env.NEXT_PUBLIC_SOCKET_URL
  authToken: string; // JWT for socket auth
  initialNetBalance: number;
  initialMembers: MemberBalance[];
}

// ---- Count-up animation hook ------------------------------------------

function useCountUp(target: number, durationMs = 800) {
  const [display, setDisplay] = useState(target);
  const prevTarget = useRef(target);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const from = prevTarget.current;
    const to = target;
    if (from === to) return;

    let start: number | null = null;

    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      setDisplay(from + (to - from) * eased);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        prevTarget.current = to;
      }
    };

    frameRef.current = requestAnimationFrame(step);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, durationMs]);

  return display;
}

// ---- Component ----------------------------------------------------------

export default function InstantBalances({
  groupId,
  groupName,
  socketUrl,
  authToken,
  initialNetBalance,
  initialMembers,
}: InstantBalancesProps) {
  const [netBalance, setNetBalance] = useState(initialNetBalance);
  const [members, setMembers] = useState<MemberBalance[]>(initialMembers);
  const [secondsAgo, setSecondsAgo] = useState(0);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [showSweep, setShowSweep] = useState(false);

  const animatedBalance = useCountUp(netBalance);

  // Sync state if initial values change (e.g. when switching groups in dashboard)
  useEffect(() => {
    setNetBalance(initialNetBalance);
    setMembers(initialMembers);
    setSecondsAgo(0);
  }, [initialNetBalance, initialMembers]);

  // --- Socket connection ---
  useEffect(() => {
    const socket: Socket = io(socketUrl, {
      auth: { token: authToken },
    });

    socket.emit("join:group", { groupId });

    socket.on("balance:updated", (payload: BalanceUpdatePayload) => {
      if (payload.groupId !== groupId) return;

      setNetBalance(payload.netBalance);
      setMembers(payload.members);
      setSecondsAgo(0);
      setShowSweep(true);
      setTimeout(() => setShowSweep(false), 1500);

      if (payload.changedMemberId) {
        setHighlightId(payload.changedMemberId);
        setTimeout(() => setHighlightId(null), 1500);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [groupId, socketUrl, authToken]);

  // --- "synced Ns ago" ticker ---
  useEffect(() => {
    const interval = setInterval(() => setSecondsAgo((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const isPositive = netBalance >= 0;
  const balanceGradient = isPositive
    ? "from-emerald-400 to-emerald-300"
    : "from-rose-400 to-rose-300";

  return (
    <div className="max-w-xl mx-auto bg-[#0a0a0f] rounded-2xl p-6 border border-white/[0.08]">
      {/* Header: live indicator + sync timer */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
          <span className="text-xs uppercase tracking-wide text-white/45">
            Live balances
          </span>
        </div>
        <span className="text-xs font-mono text-white/35">
          synced {secondsAgo}s ago
        </span>
      </div>

      {/* Balance card */}
      <div className="relative overflow-hidden rounded-[14px] border border-white/[0.08] bg-gradient-to-br from-violet-400/[0.08] to-pink-400/[0.05] p-5">
        {/* Sweep line, fires only on real update */}
        <div
          className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-violet-400 to-transparent transition-opacity duration-500 ${
            showSweep ? "opacity-100 animate-[sweep_1.5s_ease-in-out]" : "opacity-0"
          }`}
        />

        <p className="text-xs uppercase tracking-wide text-white/40 mb-1.5 font-display">
          {isPositive ? "Owed to you" : "You owe"} &middot; {groupName}
        </p>

        <p
          className={`font-mono-num text-4xl font-bold mb-5 bg-gradient-to-br ${balanceGradient} bg-clip-text text-transparent`}
        >
          {isPositive ? "+" : "-"}${Math.abs(animatedBalance).toFixed(2)}
        </p>

        <div className="flex flex-col">
          {members.map((member) => (
            <div
              key={member.id}
              className={`flex items-center justify-between py-2.5 border-t border-white/[0.06] transition-colors duration-500 ${
                highlightId === member.id ? "bg-white/[0.03]" : ""
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-[30px] h-[30px] rounded-full bg-gradient-to-br from-violet-400 to-pink-400 flex items-center justify-center text-[11px] font-bold text-[#0a0a0f] font-mono-num">
                  {member.initials}
                </div>
                <span className="text-sm text-white/85 font-display">{member.name}</span>
              </div>
              <span
                className={`font-mono-num text-sm font-bold ${
                  member.amount === 0
                    ? "text-white/40"
                    : member.amount > 0
                    ? "text-emerald-400"
                    : "text-rose-400"
                }`}
              >
                {member.amount === 0
                  ? "settled up"
                  : `${member.amount > 0 ? "+" : "-"}$${Math.abs(
                      member.amount
                    ).toFixed(2)}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

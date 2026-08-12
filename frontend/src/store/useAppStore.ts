import { create } from 'zustand';
import api from '../services/api';
import socketService from '../services/socket';

export interface User {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string;
  role?: string;
}

export interface Group {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  userBalance: number;
  memberCount: number;
  members: User[];
}

export interface ExpenseSplit {
  id: string;
  userId: string;
  amountOwed: number;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  splitType: string;
  paidById: string;
  groupId: string;
  createdAt: string;
  paidBy: { id: string; name: string; avatarUrl?: string };
  splits: ExpenseSplit[];
}

export interface Settlement {
  id: string;
  groupId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  status: string;
  createdAt: string;
  settledAt?: string | null;
  fromUser: { id: string; name: string };
  toUser: { id: string; name: string };
}

export interface GroupDetail {
  group: { id: string; name: string; createdBy: string; createdAt: string };
  members: User[];
  expenses: Expense[];
  settlements: Settlement[];
  balances: Record<string, number>;
  simplifiedPayments: Array<{
    from: string;
    fromName: string;
    to: string;
    toName: string;
    amount: number;
  }>;
}

export interface AdminMetrics {
  totalUsers: number;
  totalGroups: number;
  totalExpenses: number;
  totalExpensesVolume: number;
  totalSettlementsVolume: number;
}

export interface AdminUser {
  id: string;
  email?: string | null;
  name: string;
  role: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface AdminGroup {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  membersCount: number;
  members: Array<{ id: string; name: string; email?: string | null; avatarUrl?: string }>;
}

export interface AdminStats {
  metrics: AdminMetrics;
  users: AdminUser[];
  groups: AdminGroup[];
}

interface AppState {
  user: User | null;
  token: string | null;
  groups: Group[];
  currentGroup: GroupDetail | null;
  loading: boolean;
  error: string | null;
  adminStats: AdminStats | null;
  welcomeMessage: string | null;

  // Actions
  initializeAuth: () => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setWelcomeMessage: (msg: string | null) => void;
  login: (email: string, password?: string) => Promise<void>;
  register: (
    name: string,
    email?: string,
    password?: string,
    phone?: string,
    role?: string,
    adminSecretCode?: string
  ) => Promise<void>;
  googleLogin: (email: string, name: string, avatarUrl: string, googleId?: string) => Promise<void>;
  logout: () => void;
  setError: (err: string | null) => void;

  // Group Actions
  fetchGroups: () => Promise<void>;
  fetchGroupDetail: (id: string) => Promise<void>;
  createGroup: (name: string) => Promise<void>;
  addMember: (groupId: string, email: string) => Promise<void>;

  // Expense & Settlement Actions
  addExpense: (
    groupId: string,
    description: string,
    amount: number,
    paidById?: string,
    splits?: Array<{ userId: string; amountOwed: number }>,
    category?: string,
    splitType?: string
  ) => Promise<void>;
  deleteExpense: (groupId: string, expenseId: string) => Promise<void>;
  recordSettlement: (
    groupId: string,
    fromUserId: string,
    toUserId: string,
    amount: number
  ) => Promise<void>;
  markSettlementSettled: (groupId: string, settlementId: string) => Promise<void>;

  // Admin Actions
  adminFetchStats: () => Promise<void>;
  adminDeleteUser: (userId: string) => Promise<void>;
  adminDeleteGroup: (groupId: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  groups: [],
  currentGroup: null,
  loading: false,
  error: null,
  adminStats: null,
  welcomeMessage: null,

  setWelcomeMessage: (msg) => set({ welcomeMessage: msg }),

  initializeAuth: () => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      const parsedUser = JSON.parse(storedUser);
      set({ token, user: parsedUser });
      socketService.joinUser(parsedUser.id);
    }
  },

  setUser: (user) => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      socketService.joinUser(user.id);
    } else {
      localStorage.removeItem('user');
    }
    set({ user });
  },

  setToken: (token) => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
    set({ token });
  },

  // Login by email & password
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/login', { email, password });
      get().setToken(res.data.token);
      get().setUser(res.data.user);
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Login failed.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  register: async (name, email, password, phone, role, adminSecretCode) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/register', { name, email, password, phone, role, adminSecretCode });
      get().setToken(res.data.token);
      get().setUser(res.data.user);
      const userName = res.data.user?.name || name;
      set({ welcomeMessage: `Welcome to EquiSplit, ${userName}! 🎉 Your account is ready.` });
      localStorage.setItem('equisplit_just_signed_up', 'true');
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Registration failed.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  googleLogin: async (email, name, avatarUrl, googleId) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/google', { email, name, avatarUrl, id: googleId });
      get().setToken(res.data.token);
      get().setUser(res.data.user);
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Google Login failed.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  logout: () => {
    const currentUser = get().user;
    if (currentUser) {
      socketService.disconnect();
    }
    get().setToken(null);
    get().setUser(null);
    set({ groups: [], currentGroup: null });
  },

  setError: (err) => set({ error: err }),

  fetchGroups: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get('/groups');
      set({ groups: res.data });
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to fetch groups.' });
    } finally {
      set({ loading: false });
    }
  },

  fetchGroupDetail: async (id) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(`/groups/${id}`);
      set({ currentGroup: res.data });
      socketService.joinGroup(id);
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to fetch group details.' });
    } finally {
      set({ loading: false });
    }
  },

  createGroup: async (name) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/groups', { name });
      set((state) => ({ groups: [res.data, ...state.groups] }));
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to create group.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  addMember: async (groupId, email) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post(`/groups/${groupId}/members`, { email });
      set({ currentGroup: res.data });
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to add member.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  addExpense: async (groupId, description, amount, paidById, splits, category, splitType) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/groups/${groupId}/expenses`, {
        description,
        amount,
        paidById,
        splits,
        category,
        splitType,
      });
      await get().fetchGroupDetail(groupId);
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to add expense.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  deleteExpense: async (groupId, expenseId) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/groups/${groupId}/expenses/${expenseId}`);
      await get().fetchGroupDetail(groupId);
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to delete expense.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  recordSettlement: async (groupId, fromUserId, toUserId, amount) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/groups/${groupId}/settle`, {
        fromUserId,
        toUserId,
        amount,
      });
      await get().fetchGroupDetail(groupId);
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to record settlement.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  markSettlementSettled: async (groupId, settlementId) => {
    set({ loading: true, error: null });
    try {
      await api.patch(`/groups/${groupId}/settle/${settlementId}`);
      await get().fetchGroupDetail(groupId);
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to mark settlement as settled.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  adminFetchStats: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get('/admin/stats');
      set({ adminStats: res.data });
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to fetch admin statistics.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  adminDeleteUser: async (userId) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/admin/users/${userId}`);
      await get().adminFetchStats();
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to delete user.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  adminDeleteGroup: async (groupId) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/admin/groups/${groupId}`);
      await get().adminFetchStats();
    } catch (err: any) {
      set({ error: err.response?.data?.error || 'Failed to delete group.' });
      throw err;
    } finally {
      set({ loading: false });
    }
  },
}));

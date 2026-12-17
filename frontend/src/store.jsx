import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiDelete, apiGet, apiPatch, apiPost } from './api.js';

/*
 * The only data layer. It calls the Express API and keeps the same function
 * names and return shapes as the old demo store, but every function is async.
 * Session and data live on the server; nothing is kept in localStorage.
 */

/** A posted donation past its expiry time is shown as expired. */
export function effectiveStatus(donation) {
  if (donation.status === 'posted' && new Date(donation.expiryTime) < new Date()) return 'expired';
  return donation.status;
}

const StoreCtx = createContext(null);
export const useStore = () => useContext(StoreCtx);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false); // app-start session check is done
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [donations, setDonations] = useState([]);
  const [claims, setClaims] = useState([]);
  const [users, setUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({ meals: 0, activeDonors: 0, verifiedReceivers: 0 });

  /** Reload the role-scoped lists so the UI always matches MongoDB. */
  const refresh = useCallback(async (currentUser) => {
    if (!currentUser) {
      setDonations([]);
      setClaims([]);
      setUsers([]);
      setNotifications([]);
      return;
    }
    setLoading(true);
    const [d, c, u, n] = await Promise.all([
      apiGet('/donations'), apiGet('/claims'), apiGet('/users'), apiGet('/notifications'),
    ]);
    if (d.ok) setDonations(d.donations); else setError(d.error);
    if (c.ok) setClaims(c.claims); else setError(c.error);
    if (u.ok) setUsers(u.users); else setError(u.error);
    if (n.ok) setNotifications(n.notifications); else setError(n.error);
    setLoading(false);
  }, []);

  const refreshStats = useCallback(async () => {
    const r = await apiGet('/public/stats');
    if (r.ok) setStats(r.stats);
  }, []);

  /** On app start: ask the server who we are (cookie), then load the lists. */
  useEffect(() => {
    let alive = true;
    (async () => {
      const me = await apiGet('/auth/me');
      const currentUser = me.ok ? me.user : null;
      if (!alive) return;
      setUser(currentUser);
      await Promise.all([refresh(currentUser), refreshStats()]);
      if (alive) {
        setReady(true);
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [refresh, refreshStats]);

  const api = useMemo(() => {
    const afterWrite = async (result) => {
      if (!result.ok) setError(result.error);
      else {
        setError('');
        await Promise.all([refresh(user), refreshStats()]);
      }
      return result;
    };

    return {
      async login(email, password) {
        const r = await apiPost('/auth/login', { email, password });
        if (r.ok) {
          setUser(r.user);
          setError('');
          await Promise.all([refresh(r.user), refreshStats()]);
        } else setError(r.error);
        return r;
      },
      signup: (payload) => apiPost('/auth/register', payload),
      async logout() {
        const r = await apiPost('/auth/logout');
        setUser(null);
        await refresh(null);
        return r;
      },
      async updateProfile(patch) {
        const r = await apiPatch('/users/me', patch);
        if (r.ok) setUser(r.user);
        else setError(r.error);
        return r;
      },
      postDonation: async (data) => afterWrite(await apiPost('/donations', data)),
      claimDonation: async (id) => afterWrite(await apiPost(`/donations/${id}/claim`)),
      cancelClaim: async (claimId) => afterWrite(await apiPost(`/claims/${claimId}/cancel`)),
      advanceClaim: async (claimId, next) => afterWrite(await apiPatch(`/claims/${claimId}/status`, { next })),
      verifyUser: async (id, approve) => afterWrite(approve
        ? await apiPatch(`/admin/users/${id}/verify`)
        : await apiDelete(`/admin/users/${id}/verify`)),
      toggleFlag: async (id) => afterWrite(await apiPatch(`/admin/donations/${id}/flag`)),
      removeDonation: async (id) => afterWrite(await apiDelete(`/donations/${id}`)),
      markAllRead: async () => afterWrite(await apiPatch('/notifications/read-all')),
    };
  }, [refresh, refreshStats, user]);

  const value = useMemo(() => ({
    user, ready, loading, error, donations, claims, users, notifications, stats, ...api,
  }), [user, ready, loading, error, donations, claims, users, notifications, stats, api]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

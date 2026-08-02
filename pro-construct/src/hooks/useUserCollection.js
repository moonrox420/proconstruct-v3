import { useEffect, useState } from 'react';
import { onSnapshot, query } from 'firebase/firestore';
import { userCol } from '@/lib/collections';

/**
 * Subscribe to a per-user Firestore collection in real time.
 * Returns documents sorted newest-first by `timestamp` (when present).
 *
 * @param {string|null} uid
 * @param {string} name collection name under the user namespace
 */
export function useUserCollection(uid, name) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!uid) {
      setData([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const unsubscribe = onSnapshot(
      query(userCol(uid, name)),
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        docs.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
        setData(docs);
        setError('');
        setLoading(false);
      },
      (err) => {
        setError(err instanceof Error ? err.message : 'Realtime sync failed.');
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [uid, name]);

  return { data, loading, error };
}

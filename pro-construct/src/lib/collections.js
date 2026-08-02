import { collection, doc } from 'firebase/firestore';
import { db, appId } from './firebase';

/**
 * Firestore path helpers. All user data lives under a single per-user namespace
 * that the security rules lock down:  /artifacts/{appId}/users/{uid}/{name}
 */
export const userCol = (uid, name) => collection(db, 'artifacts', appId, 'users', uid, name);
export const userDoc = (uid, name, id) => doc(db, 'artifacts', appId, 'users', uid, name, id);

export const COLLECTIONS = {
  estimates: 'estimates',
  tasks: 'tasks',
  chat: 'chat',
};

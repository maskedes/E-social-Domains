import { doc, onSnapshot, collection, query, orderBy, limit } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../firebase';

export interface WalletTx {
  id: string;
  type: 'deposit' | 'withdraw' | 'purchase' | 'referral';
  amount: number;
  label: string;
  createdAt?: unknown;
}
export class WalletError extends Error {
  constructor(public code: 'insufficient' | 'invalid' | 'forbidden' | 'unknown') { super(code); }
}
export const subscribeBalance = (uid: string, cb: (balance: number) => void, onError?: () => void) =>
  onSnapshot(doc(db, 'users', uid), snap => cb(typeof snap.data()?.walletBalance === 'number' ? snap.data()!.walletBalance : 0), () => { cb(0); onError?.(); });
export const subscribeTransactions = (uid: string, cb: (txs: WalletTx[] | null) => void) => {
  const q = query(collection(db, 'users', uid, 'walletTransactions'), orderBy('createdAt', 'desc'), limit(20));
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() })) as WalletTx[]), () => cb([]));
};
type OpMode = 'deposit' | 'withdraw';
const callWallet = httpsCallable<{mode: OpMode; amount: number; label: string}, {balance: number}>(functions, 'walletOperation');
export async function walletOperation(_uid: string, mode: OpMode, amount: number, label: string): Promise<void> {
  if (!Number.isFinite(amount) || amount <= 0) throw new WalletError('invalid');
  try {
    await callWallet({ mode, amount, label });
  } catch (e) {
    const code = (e as {code?: string}).code;
    if (code === 'functions/failed-precondition') throw new WalletError('insufficient');
    if (code === 'functions/invalid-argument') throw new WalletError('invalid');
    if (code === 'functions/permission-denied') throw new WalletError('forbidden');
    throw new WalletError('unknown');
  }
}

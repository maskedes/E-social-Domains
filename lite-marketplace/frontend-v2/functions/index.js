'use strict';
const { setGlobalOptions } = require('firebase-functions/v2');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const functionsV1 = require('firebase-functions/v1');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp();
const db = getFirestore('default');
setGlobalOptions({ region: 'us-central1', maxInstances: 10 });

const ACTIVE_EXTENSIONS = new Set(['esocialzdomains.eu.org']);
const MAX_FREE_DOMAINS = 5;
const RESERVED = new Set(['www','mail','ns1','ns2','admin','api','root','support','ftp','smtp','imap','pop','mx','dns','whois','webmaster','postmaster','abuse','hostmaster','security','billing','login','account','dashboard','edes']);
const NAME_RE = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?$/;
function uidOf(request) {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in first.');
  return request.auth.uid;
}

exports.onUserCreate = functionsV1.auth.user().onCreate(async user => {
  const ref = db.collection('users').doc(user.uid);
  await db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (snap.exists) return;
    tx.create(ref, {
      uid: user.uid, email: user.email || '', displayName: user.displayName || '',
      photoURL: user.photoURL || '', walletBalance: 0, points: 0, invites: 0,
      bonusSlots: 0, role: 'member', programs: [], moderatorRoles: [],
      domainRegistrationCount: 0, createdAt: FieldValue.serverTimestamp()
    });
  });
});

exports.registerDomain = onCall(async request => {
  const uid = uidOf(request);
  const name = String(request.data?.name || '').trim().toLowerCase();
  const extension = String(request.data?.extension || '').trim().toLowerCase();
  if (!NAME_RE.test(name) || name.startsWith('xn--') || name.includes('--'))
    throw new HttpsError('invalid-argument', 'Use 3–63 lowercase letters, numbers or single hyphens.');
  if (RESERVED.has(name)) throw new HttpsError('invalid-argument', 'That name is reserved.');
  if (!ACTIVE_EXTENSIONS.has(extension)) throw new HttpsError('invalid-argument', 'This extension is not open for registration.');

  const fqdn = name + '.' + extension;
  const domainRef = db.collection('domains').doc(fqdn);
  const userRef = db.collection('users').doc(uid);
  await db.runTransaction(async tx => {
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists) throw new HttpsError('failed-precondition', 'User profile is not initialized.');
    const existing = await tx.get(domainRef);
    if (existing.exists) throw new HttpsError('already-exists', 'Domain is already registered.');
    const profile = userSnap.data();
    const count = Number(profile.domainRegistrationCount || 0);
    const bonus = Math.max(0, Math.floor(Number(profile.bonusSlots) || 0));
    const limit = MAX_FREE_DOMAINS + bonus;
    // Incrementing the user's counter inside this transaction serializes concurrent registrations.
    if (count >= limit) throw new HttpsError('resource-exhausted', 'Your domain registration limit has been reached.');
    tx.create(domainRef, {
      name: fqdn, userId: uid, status: 'permanent / free',
      locked: true, whois_privacy: true, createdAt: FieldValue.serverTimestamp()
    });
    tx.update(userRef, { domainRegistrationCount: count + 1 });
  });
  return { fqdn };
});

exports.walletOperation = onCall(async request => {
  const callerUid = uidOf(request);
  const { mode, amount, label } = request.data || {};
  const value = Number(amount);
  if (!['deposit','withdraw','purchase'].includes(mode) || !Number.isFinite(value) || value <= 0 || value > 10000000)
    throw new HttpsError('invalid-argument', 'Invalid wallet operation or amount.');
  if (mode === 'deposit')
    throw new HttpsError('failed-precondition', 'Deposits must be credited by a verified payment-provider webhook; this callable cannot credit deposits.');
  const userRef = db.collection('users').doc(callerUid);
  const balance = await db.runTransaction(async tx => {
    const snap = await tx.get(userRef);
    if (!snap.exists) throw new HttpsError('not-found', 'Wallet profile not found.');
    const current = Number(snap.data().walletBalance || 0);
    const next = Math.round((current - value) * 100) / 100;
    if (next < 0) throw new HttpsError('failed-precondition', 'Insufficient balance.');
    tx.update(userRef, { walletBalance: next });
    tx.create(userRef.collection('walletTransactions').doc(), {
      type: mode, amount: -value, label: String(label || mode).slice(0,80),
      createdAt: FieldValue.serverTimestamp()
    });
    return next;
  });
  return { balance };
});

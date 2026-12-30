/**
 * Firestore Rules Verification Suite (Dirty Dozen Policy Model)
 *
 * NOTE: This workspace does not run a live Firestore Emulator in CI.
 * This script mirrors the exact boolean expressions in `firestore.rules`
 * to verify all Dirty Dozen attack payloads and legitimate user flows.
 * For full emulator verification locally, install `@firebase/rules-unit-testing`
 * and run against `firebase emulators:start --only firestore`.
 */

type AuthContext = {
  uid: string;
  token: { email_verified: boolean };
} | null;

type WishDoc = Record<string, unknown>;

const SERVER_TIME = Symbol('request.time');

function isValidId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= 128 &&
    /^[a-zA-Z0-9_\-]+$/.test(id)
  );
}

function isValidWish(data: WishDoc): boolean {
  const keys = Object.keys(data);
  const hasAll = keys.includes('text') && keys.includes('createdAt');
  const hasOnly = keys.every((k) => k === 'text' || k === 'createdAt');
  const text = data.text;
  const createdAt = data.createdAt;
  return (
    hasAll &&
    hasOnly &&
    typeof text === 'string' &&
    [...text].length >= 1 &&
    [...text].length <= 40 &&
    text.trim().length >= 1 &&
    (createdAt === SERVER_TIME || createdAt instanceof Date)
  );
}

function evaluateWishRule(params: {
  op: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: 'wishes' | 'other';
  userId?: string;
  auth: AuthContext;
  incoming?: WishDoc;
  queryLimit?: number | null;
}): 'ALLOW' | 'PERMISSION_DENIED' {
  if (params.path !== 'wishes') return 'PERMISSION_DENIED';

  if (params.op === 'get') {
    return params.userId && isValidId(params.userId)
      ? 'ALLOW'
      : 'PERMISSION_DENIED';
  }
  if (params.op === 'list') {
    return params.queryLimit != null && params.queryLimit <= 20
      ? 'ALLOW'
      : 'PERMISSION_DENIED';
  }
  if (params.op === 'create') {
    const ok =
      params.auth !== null &&
      params.auth.token.email_verified === true &&
      typeof params.userId === 'string' &&
      isValidId(params.userId) &&
      params.auth.uid === params.userId &&
      params.incoming !== undefined &&
      isValidWish(params.incoming) &&
      params.incoming.createdAt === SERVER_TIME;
    return ok ? 'ALLOW' : 'PERMISSION_DENIED';
  }
  if (params.op === 'update') {
    return 'PERMISSION_DENIED';
  }
  if (params.op === 'delete') {
    const ok =
      params.auth !== null &&
      typeof params.userId === 'string' &&
      isValidId(params.userId) &&
      params.auth.uid === params.userId;
    return ok ? 'ALLOW' : 'PERMISSION_DENIED';
  }
  return 'PERMISSION_DENIED';
}

const alice: AuthContext = { uid: 'user_alice_123', token: { email_verified: true } };
const bob: AuthContext = { uid: 'user_bob_456', token: { email_verified: true } };
const unverified: AuthContext = { uid: 'user_alice_123', token: { email_verified: false } };

const tests: Array<{ name: string; expected: 'ALLOW' | 'PERMISSION_DENIED'; run: () => 'ALLOW' | 'PERMISSION_DENIED' }> = [
  // Legitimate flows
  { name: 'Public visitor list limit(20)', expected: 'ALLOW', run: () => evaluateWishRule({ op: 'list', path: 'wishes', auth: null, queryLimit: 20 }) },
  { name: 'Public visitor get valid doc', expected: 'ALLOW', run: () => evaluateWishRule({ op: 'get', path: 'wishes', userId: alice.uid, auth: null }) },
  { name: 'Verified user creates own valid wish', expected: 'ALLOW', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: alice.uid, auth: alice, incoming: { text: '2027 平安順心 ✨', createdAt: SERVER_TIME } }) },
  { name: 'Owner deletes own wish', expected: 'ALLOW', run: () => evaluateWishRule({ op: 'delete', path: 'wishes', userId: alice.uid, auth: alice }) },

  // Dirty Dozen adversarial cases
  { name: '#1 Unauthenticated create', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: alice.uid, auth: null, incoming: { text: 'Hi', createdAt: SERVER_TIME } }) },
  { name: '#2 Unverified email create', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: unverified.uid, auth: unverified, incoming: { text: 'Hi', createdAt: SERVER_TIME } }) },
  { name: '#3 Impersonate another user doc ID', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: bob.uid, auth: alice, incoming: { text: 'Hi', createdAt: SERVER_TIME } }) },
  { name: '#4 Shadow field injection (email)', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: alice.uid, auth: alice, incoming: { text: 'Hi', createdAt: SERVER_TIME, email: 'a@b.com' } }) },
  { name: '#5 Whitespace-only wish', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: alice.uid, auth: alice, incoming: { text: '   \n  ', createdAt: SERVER_TIME } }) },
  { name: '#6 Empty string wish', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: alice.uid, auth: alice, incoming: { text: '', createdAt: SERVER_TIME } }) },
  { name: '#7 Over-length wish (>40 chars)', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: alice.uid, auth: alice, incoming: { text: '願'.repeat(41), createdAt: SERVER_TIME } }) },
  { name: '#8 Wrong field type (number)', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: alice.uid, auth: alice, incoming: { text: 12345, createdAt: SERVER_TIME } }) },
  { name: '#9 Spoofed client timestamp', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'wishes', userId: alice.uid, auth: alice, incoming: { text: '2027!', createdAt: new Date('2020-01-01') } }) },
  { name: '#10 Update own existing wish', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'update', path: 'wishes', userId: alice.uid, auth: alice, incoming: { text: 'Edited', createdAt: SERVER_TIME } }) },
  { name: '#11 Delete another user wish', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'delete', path: 'wishes', userId: bob.uid, auth: alice }) },
  { name: '#12 Unbounded list query', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'list', path: 'wishes', auth: null, queryLimit: 100 }) },
  { name: '#13 ID poisoning (special chars)', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'get', path: 'wishes', userId: 'bad$id', auth: null }) },
  { name: '#14 Undeclared collection write', expected: 'PERMISSION_DENIED', run: () => evaluateWishRule({ op: 'create', path: 'other', userId: alice.uid, auth: alice, incoming: { isAdmin: true } }) },
];

let failed = 0;
for (const t of tests) {
  const actual = t.run();
  const ok = actual === t.expected;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${t.name} -> ${actual} (expected ${t.expected})`);
}

if (failed > 0) {
  process.exit(1);
}
console.log(`\nAll ${tests.length} policy-model checks passed.`);

/**
 * Firestore Rules Policy-Model Verification Suite
 * Mirrors all boolean checks in `firestore.rules` for `wishes`, `craftingLeaderboard`,
 * and `playerBackpacks`.
 */

type AuthContext = { uid: string; token: { email_verified: boolean } } | null;
type DocData = Record<string, unknown>;
const SERVER_TIME = Symbol('request.time');

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_\-]+$/.test(id);
}

function isValidWish(data: DocData): boolean {
  const keys = Object.keys(data);
  const text = data.text;
  return (
    keys.includes('text') &&
    keys.includes('createdAt') &&
    keys.every((k) => k === 'text' || k === 'createdAt') &&
    typeof text === 'string' &&
    [...text].length >= 1 &&
    [...text].length <= 40 &&
    text.trim().length >= 1 &&
    data.createdAt === SERVER_TIME
  );
}

function isValidCraftingScore(data: DocData): boolean {
  const keys = Object.keys(data);
  const nickname = data.nickname;
  const bestTimeMs = data.bestTimeMs;
  return (
    keys.includes('nickname') &&
    keys.includes('bestTimeMs') &&
    keys.includes('completedAt') &&
    keys.every((k) => k === 'nickname' || k === 'bestTimeMs' || k === 'completedAt') &&
    typeof nickname === 'string' &&
    [...nickname].length >= 1 &&
    [...nickname].length <= 16 &&
    nickname.trim().length >= 1 &&
    typeof bestTimeMs === 'number' &&
    bestTimeMs >= 3000 &&
    bestTimeMs <= 3600000 &&
    data.completedAt === SERVER_TIME
  );
}

const ORE_KEYS = ['coal', 'iron', 'gold', 'diamond', 'emerald'];
function isValidOreCount(v: unknown): boolean {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 1000000;
}

function isValidBackpack(data: DocData): boolean {
  const keys = Object.keys(data);
  const ores = data.ores as Record<string, unknown> | undefined;
  if (!ores || typeof ores !== 'object' || Array.isArray(ores)) return false;
  const oreKeys = Object.keys(ores);
  return (
    keys.includes('xp') &&
    keys.includes('kills') &&
    keys.includes('ores') &&
    keys.includes('updatedAt') &&
    keys.every((k) => k === 'xp' || k === 'kills' || k === 'ores' || k === 'updatedAt') &&
    typeof data.xp === 'number' && Number.isInteger(data.xp) && data.xp >= 0 && data.xp <= 10000000 &&
    typeof data.kills === 'number' && Number.isInteger(data.kills) && data.kills >= 0 && data.kills <= 1000000 &&
    ORE_KEYS.every((k) => oreKeys.includes(k)) &&
    oreKeys.every((k) => ORE_KEYS.includes(k) && isValidOreCount(ores[k])) &&
    data.updatedAt === SERVER_TIME
  );
}

function evalRule(p: {
  col: 'wishes' | 'craftingLeaderboard' | 'playerBackpacks' | 'other';
  op: 'get' | 'list' | 'create' | 'update' | 'delete';
  userId?: string;
  auth: AuthContext;
  incoming?: DocData;
  existing?: DocData;
  queryLimit?: number | null;
}): 'ALLOW' | 'PERMISSION_DENIED' {
  const verified = Boolean(p.auth && p.auth.token.email_verified);
  const isOwner = Boolean(p.auth && p.userId && p.auth.uid === p.userId);
  const validId = Boolean(p.userId && isValidId(p.userId));

  if (p.col === 'wishes') {
    if (p.op === 'get') return validId ? 'ALLOW' : 'PERMISSION_DENIED';
    if (p.op === 'list') return p.queryLimit != null && p.queryLimit <= 20 ? 'ALLOW' : 'PERMISSION_DENIED';
    if (p.op === 'create') return verified && isOwner && validId && p.incoming && isValidWish(p.incoming) ? 'ALLOW' : 'PERMISSION_DENIED';
    if (p.op === 'update') return 'PERMISSION_DENIED';
    if (p.op === 'delete') return isOwner && validId ? 'ALLOW' : 'PERMISSION_DENIED';
  }
  if (p.col === 'craftingLeaderboard') {
    if (p.op === 'get') return validId ? 'ALLOW' : 'PERMISSION_DENIED';
    if (p.op === 'list') return p.queryLimit != null && p.queryLimit <= 20 ? 'ALLOW' : 'PERMISSION_DENIED';
    if (p.op === 'create') return verified && isOwner && validId && p.incoming && isValidCraftingScore(p.incoming) ? 'ALLOW' : 'PERMISSION_DENIED';
    if (p.op === 'update') {
      return verified && isOwner && validId && p.incoming && p.existing && isValidCraftingScore(p.incoming) && Number(p.incoming.bestTimeMs) <= Number(p.existing.bestTimeMs)
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    if (p.op === 'delete') return isOwner && validId ? 'ALLOW' : 'PERMISSION_DENIED';
  }
  if (p.col === 'playerBackpacks') {
    if (p.op === 'get') return isOwner && validId ? 'ALLOW' : 'PERMISSION_DENIED';
    if (p.op === 'list') return 'PERMISSION_DENIED';
    if (p.op === 'create' || p.op === 'update') {
      return verified && isOwner && validId && p.incoming && isValidBackpack(p.incoming) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (p.op === 'delete') return isOwner && validId ? 'ALLOW' : 'PERMISSION_DENIED';
  }
  return 'PERMISSION_DENIED';
}

const alice: AuthContext = { uid: 'user_alice_123', token: { email_verified: true } };
const bob: AuthContext = { uid: 'user_bob_456', token: { email_verified: true } };
const unverified: AuthContext = { uid: 'user_alice_123', token: { email_verified: false } };
const goodBag: DocData = { xp: 150, kills: 4, ores: { coal: 2, iron: 1, gold: 0, diamond: 1, emerald: 0 }, updatedAt: SERVER_TIME };

const tests: Array<{ name: string; expected: 'ALLOW' | 'PERMISSION_DENIED'; actual: 'ALLOW' | 'PERMISSION_DENIED' }> = [
  // Wishes
  { name: 'wishes: public list limit 20', expected: 'ALLOW', actual: evalRule({ col: 'wishes', op: 'list', auth: null, queryLimit: 20 }) },
  { name: 'wishes: unauth create denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'wishes', op: 'create', userId: alice.uid, auth: null, incoming: { text: 'Hi', createdAt: SERVER_TIME } }) },
  { name: 'wishes: valid create allowed', expected: 'ALLOW', actual: evalRule({ col: 'wishes', op: 'create', userId: alice.uid, auth: alice, incoming: { text: '2027 加油', createdAt: SERVER_TIME } }) },
  { name: 'wishes: update denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'wishes', op: 'update', userId: alice.uid, auth: alice, incoming: { text: 'Edit', createdAt: SERVER_TIME } }) },

  // Crafting Leaderboard
  { name: 'leaderboard: public list limit 20', expected: 'ALLOW', actual: evalRule({ col: 'craftingLeaderboard', op: 'list', auth: null, queryLimit: 20 }) },
  { name: 'leaderboard: unbounded list denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'craftingLeaderboard', op: 'list', auth: null, queryLimit: 50 }) },
  { name: 'leaderboard: valid create allowed', expected: 'ALLOW', actual: evalRule({ col: 'craftingLeaderboard', op: 'create', userId: alice.uid, auth: alice, incoming: { nickname: '方塊勇者', bestTimeMs: 25400, completedAt: SERVER_TIME } }) },
  { name: 'leaderboard: unauth create denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'craftingLeaderboard', op: 'create', userId: alice.uid, auth: null, incoming: { nickname: '方塊勇者', bestTimeMs: 25400, completedAt: SERVER_TIME } }) },
  { name: 'leaderboard: unverified create denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'craftingLeaderboard', op: 'create', userId: unverified.uid, auth: unverified, incoming: { nickname: '方塊勇者', bestTimeMs: 25400, completedAt: SERVER_TIME } }) },
  { name: 'leaderboard: too-fast score (<3s) denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'craftingLeaderboard', op: 'create', userId: alice.uid, auth: alice, incoming: { nickname: 'Cheater', bestTimeMs: 500, completedAt: SERVER_TIME } }) },
  { name: 'leaderboard: extra PII field denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'craftingLeaderboard', op: 'create', userId: alice.uid, auth: alice, incoming: { nickname: 'Hero', bestTimeMs: 25000, completedAt: SERVER_TIME, email: 'a@b.com' } }) },
  { name: 'leaderboard: faster update allowed', expected: 'ALLOW', actual: evalRule({ col: 'craftingLeaderboard', op: 'update', userId: alice.uid, auth: alice, existing: { nickname: 'Hero', bestTimeMs: 25000, completedAt: SERVER_TIME }, incoming: { nickname: 'Hero', bestTimeMs: 21000, completedAt: SERVER_TIME } }) },
  { name: 'leaderboard: slower update denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'craftingLeaderboard', op: 'update', userId: alice.uid, auth: alice, existing: { nickname: 'Hero', bestTimeMs: 25000, completedAt: SERVER_TIME }, incoming: { nickname: 'Hero', bestTimeMs: 30000, completedAt: SERVER_TIME } }) },
  { name: 'leaderboard: other user delete denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'craftingLeaderboard', op: 'delete', userId: bob.uid, auth: alice }) },

  // Player Backpacks
  { name: 'backpack: owner get allowed', expected: 'ALLOW', actual: evalRule({ col: 'playerBackpacks', op: 'get', userId: alice.uid, auth: alice }) },
  { name: 'backpack: other user get denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'playerBackpacks', op: 'get', userId: bob.uid, auth: alice }) },
  { name: 'backpack: list denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'playerBackpacks', op: 'list', auth: alice }) },
  { name: 'backpack: valid create allowed', expected: 'ALLOW', actual: evalRule({ col: 'playerBackpacks', op: 'create', userId: alice.uid, auth: alice, incoming: goodBag }) },
  { name: 'backpack: negative xp denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'playerBackpacks', op: 'create', userId: alice.uid, auth: alice, incoming: { ...goodBag, xp: -10 } }) },
  { name: 'backpack: extra ore key denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'playerBackpacks', op: 'create', userId: alice.uid, auth: alice, incoming: { ...goodBag, ores: { coal: 1, iron: 0, gold: 0, diamond: 0, emerald: 0, netherite: 1 } } }) },
  { name: 'other collection denied', expected: 'PERMISSION_DENIED', actual: evalRule({ col: 'other', op: 'create', userId: alice.uid, auth: alice, incoming: {} }) },
];

let failed = 0;
for (const t of tests) {
  const ok = t.actual === t.expected;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${t.name} -> ${t.actual}`);
}
if (failed > 0) process.exit(1);
console.log(`\nAll ${tests.length} policy-model checks passed.`);

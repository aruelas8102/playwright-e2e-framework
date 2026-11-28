/** Demo accounts available in SauceDemo. Each one simulates a different kind of user. */
export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
} as const;

export type Username = (typeof USERS)[keyof typeof USERS];

/**
 * Access matrix: who can sign in and what they should see.
 * Tests loop over this table, so adding a new account is a one-line change.
 */
export const ACCESS_MATRIX: ReadonlyArray<{
  username: Username;
  canSignIn: boolean;
  expectedError?: string;
  note: string;
}> = [
  { username: USERS.standard, canSignIn: true, note: 'regular customer' },
  { username: USERS.problem, canSignIn: true, note: 'account with known UI defects' },
  { username: USERS.performanceGlitch, canSignIn: true, note: 'slow sign-in, no sleeps needed' },
  { username: USERS.error, canSignIn: true, note: 'account with known action errors' },
  { username: USERS.visual, canSignIn: true, note: 'account with visual differences' },
  {
    username: USERS.lockedOut,
    canSignIn: false,
    expectedError: 'Epic sadface: Sorry, this user has been locked out.',
    note: 'blocked account',
  },
];

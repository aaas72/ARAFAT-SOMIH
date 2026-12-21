/** Runs once when the server starts (not during `next build`). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build') return;

  const { checkEnv } = await import('./lib/env');
  checkEnv();

  if (process.env.NODE_ENV === 'production') {
    const { refreshPagesAfterStart } = await import('./lib/startup');
    refreshPagesAfterStart();
  }
}

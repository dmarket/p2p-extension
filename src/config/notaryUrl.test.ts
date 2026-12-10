import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotaryConfig } from '@dmarket/p2p-tracker-core-domain';
import { defaultEnvironment } from '@/config/defaultEnvironment';
import {
  applyNotaryEgress,
  DEFAULT_NOTARY_URL,
  EGRESS_WORKER_URL,
  egressWorkerUrl,
  PROD_NOTARY_URL,
  resolveNotaryUrl,
  STAGE_EGRESS_WORKER_URL,
} from '@/config/notaryUrl';
import type { TrackerOverrides } from '@/config/settings';

// The precedence table from resolveNotaryUrl's KDoc, asserted rather than described. Both bugs this
// function has had were ordering bugs (a build default outranking a publish; "never spoke" and "cleared"
// collapsing into one state), and until this file existed the order was pinned only by a comment in an
// entrypoint that cannot be imported into a test.
describe('resolveNotaryUrl', () => {
  const PUBLISHED = 'wss://published.test/v1/';
  const CONSOLE = 'wss://console.test/v1/';

  it('the debug console wins over everything', () => {
    expect(resolveNotaryUrl(PUBLISHED, CONSOLE)).toBe(CONSOLE);
    expect(resolveNotaryUrl(undefined, CONSOLE)).toBe(CONSOLE);
  });

  it('a publish outranks the build default — the regression that cost a harness lane a false UnknownIssuer', () => {
    expect(resolveNotaryUrl(PUBLISHED, undefined)).toBe(PUBLISHED);
  });

  it('with nothing else, the build default applies — every build boots with a notary', () => {
    expect(resolveNotaryUrl(undefined, undefined)).toBe(DEFAULT_NOTARY_URL);
    expect(DEFAULT_NOTARY_URL).toBeTruthy();
  });

  it('"cleared" and "never spoke" resolve differently: a clear takes no build default', () => {
    // The whole reason the console value is three-state. A clear leaves a publish standing…
    expect(resolveNotaryUrl(PUBLISHED, null)).toBe(PUBLISHED);
    // …and with no publish reaches the core's own default, which is the only route to the no-op prover.
    expect(resolveNotaryUrl(undefined, null)).toBeUndefined();
  });

  it('production compiles in the production notary', () => {
    // The dev arm is behind `import.meta.env.DEV`, and vitest runs with DEV true and this repo's real
    // .env loaded — so assert what is invariant either way: the fallback is production's notary, and the
    // literal is pinned here because it is a deployed endpoint (a typo in it ships a build whose every
    // proof dies in the field).
    expect(PROD_NOTARY_URL).toBe('wss://api.dmarket.com/provenance/v1/');
    expect(resolveNotaryUrl(undefined, undefined)).toBe(defaultEnvironment().notaryUrl ?? PROD_NOTARY_URL);
  });

  it('agrees with the installed core, which defaults the same field to the same notary', () => {
    // The one assertion that makes keeping our own copy of this URL safe. The core needs its own default
    // (a host that configures nothing must still attest through a real notary) and we need ours (the debug
    // console reports the notary the tracker was started with, and would otherwise say "noop" over an
    // armed core) — so the string exists in two repos and nothing else checks that they match:
    // `check-core-params` compares parameter names and arity, not values, and once both copies are in the
    // bundle the grep in scripts/verify-build.mjs cannot tell them apart.
    //
    // Against the real installed package, like the rest of src/core/config.test.ts: a core bump that moves
    // the notary fails here rather than in the field.
    //
    // The constant, not `new NotaryConfig().notaryUrl` — that the core's FIELD default is sourced from its
    // own constant is the core's assertion to make (`TrackerConfigTest` makes it), and re-making it here
    // would be the same fact owned in two repos, which is the problem this test exists to solve.
    expect(PROD_NOTARY_URL).toBe(NotaryConfig.Companion.PRODUCTION_NOTARY_URL);
  });
});

// The repo's real .env leaks into import.meta.env under vitest, so every case pins the environment itself.
describe('egressWorkerUrl / applyNotaryEgress', () => {
  const env = (stage: boolean, dev: boolean) => {
    for (const [k, on] of [['STAGE', stage], ['DEV', dev]] as const) {
      vi.stubEnv(`WXT_${k}_API_URL`, on ? `https://api-${k}.example` : '');
      vi.stubEnv(`WXT_${k}_FE_URL`, on ? `https://fe-${k}.example/` : '');
    }
  };
  beforeEach(() => env(false, false));

  it('picks the Worker of the environment the build boots against, and none for Dev', () => {
    expect(egressWorkerUrl()).toBe(EGRESS_WORKER_URL);
    env(true, true);
    expect(egressWorkerUrl()).toBe(STAGE_EGRESS_WORKER_URL);
    env(false, true);
    expect(egressWorkerUrl()).toBeUndefined();
    // Deployed endpoints: a typo here ships a build whose every egress proof dies.
    expect(EGRESS_WORKER_URL).toBe('wss://p2p-wss-proxy.dmarket.com/notary/egress/v1');
  });

  it('on: proxy through the Worker, replacing a published notary URL and keeping the other fields', () => {
    const published: TrackerOverrides = { notary: { mode: 'mpc', notaryUrl: 'wss://notary.test/v1/', maxRecvData: 9 } };
    expect(applyNotaryEgress(published, true).notary).toEqual({
      mode: 'proxy',
      transport: 'egress',
      notaryUrl: EGRESS_WORKER_URL,
      maxRecvData: 9,
    });
  });

  it('off, or no Worker for this environment: the published overrides pass through untouched', () => {
    const published: TrackerOverrides = { notary: { mode: 'mpc' } };
    expect(applyNotaryEgress(published, false)).toBe(published);
    env(false, true);
    expect(applyNotaryEgress(published, true)).toBe(published);
  });
});

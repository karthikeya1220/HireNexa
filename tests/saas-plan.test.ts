import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getPlanLimits, PLAN_LIMITS } from '../server/utils/plan-limits.ts';

describe('SaaS plan limits', () => {
  it('returns starter limits for unknown or starter plan', () => {
    assert.deepEqual(getPlanLimits('starter'), PLAN_LIMITS.starter);
    assert.deepEqual(getPlanLimits(undefined), PLAN_LIMITS.starter);
    assert.equal(getPlanLimits('starter').seats, 1);
    assert.equal(getPlanLimits('starter').activeJobs, 2);
    assert.equal(getPlanLimits('starter').aiCreditsPerMonth, 50);
  });

  it('returns growth and enterprise limits accurately', () => {
    assert.equal(getPlanLimits('growth').seats, 5);
    assert.equal(getPlanLimits('growth').activeJobs, 15);
    assert.equal(getPlanLimits('growth').aiCreditsPerMonth, 500);
    assert.equal(getPlanLimits('enterprise').seats, -1);
    assert.equal(getPlanLimits('enterprise').activeJobs, -1);
    assert.equal(getPlanLimits('enterprise').aiCreditsPerMonth, 2500);
  });
});

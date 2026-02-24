/* eslint-disable jest/no-commented-out-tests */
const onboardingRouter = require('../onboarding');

describe('route/onboarding', () => {
  it('should have expected /save-focus-area route', async () => {
    const path = '/save-focus-area';
    const result = onboardingRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /save-additional-preference route', async () => {
    const path = '/save-additional-preference';
    const result = onboardingRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /save-preference-location route', async () => {
    const path = '/save-preference-location';
    const result = onboardingRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /impact-strategy/save-beneficiary route', async () => {
    const path = '/impact-strategy/save-beneficiary';
    const result = onboardingRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  //   it('should have expected /list-organisation-entities route', async () => {
  //     const path = '/list-organisation-entities';
  //     const result = onboardingRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ get: true });
  //   });
  //   it('should have expected /add-addition-perference route', async () => {
  //     const path = '/add-addition-perference';
  //     const result = onboardingRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });
  //   it('should have expected /save-perference-location route', async () => {
  //     const path = '/save-perference-location';
  //     const result = onboardingRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });
  //   it('should have expected /list-countries route', async () => {
  //     const path = '/list-countries';
  //     const result = onboardingRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ get: true });
  //   });

  //   it('should have expected /orgainsation-impact-area', async () => {
  //     const path = '/orgainsation-impact-area';
  //     const result = onboardingRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ get: true });
  //   });

  //   it('should have expected /update-onboarding-status', async () => {
  //     const path = '/update-onboarding-status';
  //     const result = onboardingRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });
});

const programRouter = require('../buyerOrganisationProgram');

describe('route/buyer-org-program', () => {
  it('should have expected /get-buyer-org-programs-stats', async () => {
    const path = '/get-buyer-org-programs-stats';
    const result = programRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /filter-buyer-program', async () => {
    const path = '/filter-buyer-program';
    const result = programRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
});

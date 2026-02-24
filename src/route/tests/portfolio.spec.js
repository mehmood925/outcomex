const router = require('../portfolio');

describe('route/portfolio', () => {
  it('should have expected /create-portfolio', async () => {
    const path = '/create-portfolio';
    const result = router.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /add-portfolio-impacts', async () => {
    const path = '/add-portfolio-impacts';
    const result = router.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /add-portfolio-geography', async () => {
    const path = '/add-portfolio-geography';
    const result = router.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /add-portfolio-beneficiaries', async () => {
    const path = '/add-portfolio-beneficiaries';
    const result = router.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /add-portfolio-additional-preferences', async () => {
    const path = '/add-portfolio-additional-preferences';
    const result = router.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /list-available-programs', async () => {
    const path = '/list-available-programs';
    const result = router.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ get: true });
  });
  it('should have expected /add-portfolio-programs', async () => {
    const path = '/add-portfolio-programs';
    const result = router.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
  it('should have expected /list-buyer-portfolio', async () => {
    const path = '/list-buyer-portfolio';
    const result = router.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ get: true });
  });
  it('should have expected /view-portfolio', async () => {
    const path = '/view-portfolio';
    const result = router.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
});

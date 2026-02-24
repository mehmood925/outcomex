/* eslint-disable jest/no-commented-out-tests */
const organisationRouter = require('../organisation');

describe('route/organisation', () => {
  //   it('should have expected /save-organisation-info route', async () => {
  //     const path = '/save-organisation-info';
  //     const result = organisationRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });

  //   it('should have expected /update-focus-area route', async () => {
  //     const path = '/update-focus-area';
  //     const result = organisationRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });

  it('should have expected /update-organisation route', async () => {
    const path = '/update-organisation';
    const result = organisationRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });

  it('should have expected /get-organisation route', async () => {
    const path = '/get-organisation';
    const result = organisationRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ get: true });
  });

  //   it('should have expected /get-organisation-user route', async () => {
  //     const path = '/get-organisation-user';
  //     const result = organisationRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ get: true });
  //   });
});

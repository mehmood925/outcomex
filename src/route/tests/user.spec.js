/* eslint-disable jest/no-commented-out-tests */
const userRouter = require('../user');

describe('route/user', () => {
  it('should have expected /list-organisation-user route', async () => {
    const path = '/list-organisation-user';
    const result = userRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ get: true });
  });

  //   it('should have expected /forget-password route', async () => {
  //     const path = '/forget-password';
  //     const result = userRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });

  //   it('should have expected /verify-forgetpassword-token route', async () => {
  //     const path = '/verify-forgetpassword-token';
  //     const result = userRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ get: true });
  //   });

  //   it('should have expected /reset-password route', async () => {
  //     const path = '/reset-password';
  //     const result = userRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });

  //   it('should have expected /invite-users route', async () => {
  //     const path = '/invite-users';
  //     const result = userRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });

  //   it('should have expected /sort-users route', async () => {
  //     const path = '/sort-users';
  //     const result = userRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });

  it('should have expected /buyer-signup route', async () => {
    const path = '/buyer-signup';
    const result = userRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });

  it('should have expected /verify-buyer route', async () => {
    const path = '/verify-buyer';
    const result = userRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });

  it('should have expected /buyer-signin route', async () => {
    const path = '/buyer-signin';
    const result = userRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });

  it('should have expected /resend-link route', async () => {
    const path = '/resend-link';
    const result = userRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });

  it('should have expected /update-profile route', async () => {
    const path = '/update-profile';
    const result = userRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });

  //   it('should have expected /edit-user-name route', async () => {
  //     const path = '/edit-user-name';
  //     const result = userRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ post: true });
  //   });

  //   it('should have expected /get-invited-user route', async () => {
  //     const path = '/get-invited-user';
  //     const result = userRouter.stack.find((s) => s.route.path === path);
  //     expect(result).not.toBeUndefined();
  //     expect(result.route.path).toEqual(path);
  //     expect(result.route.methods).toEqual({ get: true });
  //   });
});

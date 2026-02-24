/* eslint-disable jest/no-commented-out-tests */
const orderRouter = require('../order');

// describe('route/order', () => {
//   it('should have expected /list-order-history', async () => {
//     const path = '/list-order-history';
//     const result = orderRouter.stack.find((s) => s.route.path === path);
//     expect(result).not.toBeUndefined();
//     expect(result.route.path).toEqual(path);
//     expect(result.route.methods).toEqual({ get: true });
//   });
// });
describe('route/order', () => {
  it('should have expected /list-order-history', async () => {
    const path = '/list-order-history';
    const result = orderRouter.stack.find((s) => s.route.path === path);
    expect(result).not.toBeUndefined();
    expect(result.route.path).toEqual(path);
    expect(result.route.methods).toEqual({ post: true });
  });
});

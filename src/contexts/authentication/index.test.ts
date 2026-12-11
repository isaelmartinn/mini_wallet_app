import * as authentication from './index';

describe('authentication barrel', () => {
  it('publishes the session hooks, the current user hook and the current user use case', () => {
    expect(Object.keys(authentication).sort()).toEqual([
      'GetCurrentUserUseCase',
      'useAuthSession',
      'useCurrentUser',
      'useLogout',
    ]);
  });
});

import * as contacts from './index';

describe('contacts barrel', () => {
  it('publishes only the ContactPicker component', () => {
    expect(Object.keys(contacts)).toEqual(['ContactPicker']);
  });
});

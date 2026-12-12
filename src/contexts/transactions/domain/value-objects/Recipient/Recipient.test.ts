import { AccountOrPhone } from '../AccountOrPhone/AccountOrPhone';
import { RecipientName } from '../RecipientName/RecipientName';
import { Recipient } from './Recipient';

describe('Recipient', () => {
  it('keeps the name and the account or phone it was built with', () => {
    const name = RecipientName.create('Juan Pérez').getOrThrow();
    const accountOrPhone = AccountOrPhone.create('1234567890').getOrThrow();

    const recipient = new Recipient(name, accountOrPhone);

    expect(recipient.name).toBe(name);
    expect(recipient.accountOrPhone).toBe(accountOrPhone);
  });
});

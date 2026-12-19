import { MXN, Money } from '@shared/domain';
import { AccountOrPhone } from '@contexts/transactions/domain/value-objects/AccountOrPhone/AccountOrPhone';
import { Recipient } from '@contexts/transactions/domain/value-objects/Recipient/Recipient';
import { RecipientName } from '@contexts/transactions/domain/value-objects/RecipientName/RecipientName';
import { TransactionDraft } from './TransactionDraft';

const pesos = (value: number): Money =>
  Money.fromDecimalString(String(value), MXN).getOrThrow();

const recipient = new Recipient(
  RecipientName.create('Juan Pérez').getOrThrow(),
  AccountOrPhone.create('1234567890').getOrThrow(),
);

const otherRecipient = new Recipient(
  RecipientName.create('Ana López').getOrThrow(),
  AccountOrPhone.create('0987654321').getOrThrow(),
);

describe('TransactionDraft', () => {
  it('uses a zero fee when none is given', () => {
    const draft = new TransactionDraft(pesos(100), recipient);

    expect(draft.fee.equals(Money.zero(MXN))).toBe(true);
  });

  it('returns a new draft with the amount replaced', () => {
    const draft = new TransactionDraft(pesos(100), recipient);

    const updated = draft.withAmount(pesos(250));

    expect(updated.amount.toPesos()).toBe(250);
    expect(updated.recipient).toBe(recipient);
    expect(draft.amount.toPesos()).toBe(100);
  });

  it('returns a new draft with the recipient replaced', () => {
    const draft = new TransactionDraft(pesos(100), null);

    const updated = draft.withRecipient(otherRecipient);

    expect(updated.recipient).toBe(otherRecipient);
    expect(updated.amount.toPesos()).toBe(100);
    expect(draft.recipient).toBeNull();
  });
});

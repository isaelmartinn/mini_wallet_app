import type { AccountOrPhone } from '../AccountOrPhone/AccountOrPhone';
import type { RecipientName } from '../RecipientName/RecipientName';

export class Recipient {
  constructor(
    readonly name: RecipientName,
    readonly accountOrPhone: AccountOrPhone,
  ) {}
}

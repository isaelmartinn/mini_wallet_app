import type { AccountOrPhone } from './AccountOrPhone';
import type { RecipientName } from './RecipientName';

export class Recipient {
  constructor(
    readonly name: RecipientName,
    readonly accountOrPhone: AccountOrPhone,
  ) {}
}

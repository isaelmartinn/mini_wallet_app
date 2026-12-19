import assert from 'node:assert/strict';
import { Before, Given, Then, When } from '@cucumber/cucumber';
import { MXN, Money, Result, ValidationError } from '@shared/domain';
import { InMemoryWalletGateway } from '@contexts/transactions/infrastructure/gateways/InMemoryWalletGateway/InMemoryWalletGateway';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';
import { SetAmountUseCase } from './SetAmountUseCase';

let balance: Money = Money.zero(MXN);
let result: Result<Money> | undefined;

Before(() => {
  balance = Money.zero(MXN);
  result = undefined;
});

Given('the wallet has {int} pesos available', (pesos: number) => {
  balance = Money.fromCents(pesos * 100, MXN).getOrThrow();
});

When('the user types the amount {string}', (text: string) => {
  const useCase = new SetAmountUseCase(
    new InMemoryWalletGateway(balance),
    new TransactionValidationService(),
  );
  result = useCase.execute(text);
});

Then('the amount is {int} cents', (cents: number) => {
  assert.equal(result?.isOk(), true);
  assert.equal(result?.value?.cents, cents);
});

Then('the amount is rejected as not valid', () => {
  assert.ok(result?.error instanceof ValidationError);
});

Then('the amount is rejected because the balance is insufficient', () => {
  assert.ok(result?.error instanceof InsufficientBalanceError);
});

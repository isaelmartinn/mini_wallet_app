import { SetAmountUseCase } from './SetAmountUseCase';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { InvalidAmountError } from '@contexts/transactions/domain/errors/InvalidAmountError/InvalidAmountError';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';
import { type IWalletGateway } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import { Result } from '@shared/domain';
import { MXN, Money } from '@shared/domain';

describe('SetAmountUseCase', () => {
  let walletGateway: jest.Mocked<IWalletGateway>;
  let useCase: SetAmountUseCase;

  beforeEach(() => {
    walletGateway = {
      getBalance: jest
        .fn()
        .mockReturnValue(Result.ok(Money.fromPesos(500, MXN).getOrThrow())),
      recordDebit: jest.fn(),
    };
    useCase = new SetAmountUseCase(
      walletGateway,
      new TransactionValidationService(),
    );
  });

  it('returns the amount when it is positive and within the balance', () => {
    const result = useCase.execute(100);

    expect(result.isOk()).toBe(true);
    expect(result.value?.toPesos()).toBe(100);
  });

  it('fails with InvalidAmountError for a zero amount', () => {
    expect(useCase.execute(0).error).toBeInstanceOf(InvalidAmountError);
  });

  it('fails with InsufficientBalanceError when the amount exceeds the balance', () => {
    expect(useCase.execute(600).error).toBeInstanceOf(InsufficientBalanceError);
  });

  it('fails when the amount is not a finite number', () => {
    expect(useCase.execute(NaN).isFail()).toBe(true);
  });
});

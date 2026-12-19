import { SetAmountUseCase } from './SetAmountUseCase';
import { InsufficientBalanceError } from '@contexts/transactions/domain/errors/InsufficientBalanceError/InsufficientBalanceError';
import { InvalidAmountError } from '@contexts/transactions/domain/errors/InvalidAmountError/InvalidAmountError';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';
import { type IWalletGateway } from '@contexts/transactions/domain/repositories/IWalletGateway/IWalletGateway';
import { Result, ValidationError } from '@shared/domain';
import { MXN, Money } from '@shared/domain';

describe('SetAmountUseCase', () => {
  let walletGateway: jest.Mocked<IWalletGateway>;
  let useCase: SetAmountUseCase;

  beforeEach(() => {
    walletGateway = {
      getBalance: jest
        .fn()
        .mockReturnValue(
          Result.ok(Money.fromDecimalString('500', MXN).getOrThrow()),
        ),
      recordDebit: jest.fn(),
    };
    useCase = new SetAmountUseCase(
      walletGateway,
      new TransactionValidationService(),
    );
  });

  it('returns the amount in cents when it is positive and within the balance', () => {
    const result = useCase.execute('100.50');

    expect(result.isOk()).toBe(true);
    expect(result.value?.cents).toBe(10050);
  });

  it('fails with InvalidAmountError for a zero amount', () => {
    expect(useCase.execute('0').error).toBeInstanceOf(InvalidAmountError);
  });

  it('fails with InsufficientBalanceError when the amount exceeds the balance', () => {
    expect(useCase.execute('600').error).toBeInstanceOf(
      InsufficientBalanceError,
    );
  });

  it('fails with ValidationError when the text is not a decimal amount', () => {
    const result = useCase.execute('1.234');

    expect(result.isFail()).toBe(true);
    expect(result.error).toBeInstanceOf(ValidationError);
  });
});

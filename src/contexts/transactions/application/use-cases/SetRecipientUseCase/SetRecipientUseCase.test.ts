import { SetRecipientUseCase } from './SetRecipientUseCase';
import { TransactionValidationService } from '@contexts/transactions/domain/services/TransactionValidationService/TransactionValidationService';

describe('SetRecipientUseCase', () => {
  const useCase = new SetRecipientUseCase(new TransactionValidationService());

  it('returns the recipient when the data is valid', () => {
    const result = useCase.execute('Juan Pérez', '1234567890');

    expect(result.isOk()).toBe(true);
    expect(result.value?.name.value).toBe('Juan Pérez');
  });

  it('returns the field errors when the data is invalid', () => {
    const result = useCase.execute('AB', '123');

    expect(result.isFail()).toBe(true);
    expect(result.error).toMatchObject({
      fields: { name: 'TOO_SHORT', accountOrPhone: 'INVALID' },
    });
  });
});

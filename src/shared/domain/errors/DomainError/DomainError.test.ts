import { DomainError } from './DomainError';

class SampleError extends DomainError {}

describe('DomainError', () => {
  it('keeps the message it was created with', () => {
    const error = new DomainError('Something failed');

    expect(error.message).toBe('Something failed');
  });

  it('is an Error', () => {
    expect(new DomainError('Something failed')).toBeInstanceOf(Error);
  });

  it('is named after its class', () => {
    expect(new DomainError('Something failed').name).toBe('DomainError');
    expect(new SampleError('Something failed').name).toBe('SampleError');
  });

  it('keeps subclass instances recognizable as DomainError', () => {
    const error = new SampleError('Something failed');

    expect(error).toBeInstanceOf(DomainError);
    expect(error).toBeInstanceOf(SampleError);
  });
});

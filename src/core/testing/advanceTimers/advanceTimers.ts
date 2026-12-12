import { act } from '@testing-library/react-native';

export const advanceTimers = async (ms: number): Promise<void> => {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
};

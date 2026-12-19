import { renderHook } from '@testing-library/react-native';
import { usePreventBackWhileProcessing } from './usePreventBackWhileProcessing';

type BeforeRemoveListener = (event: { preventDefault: () => void }) => void;

describe('usePreventBackWhileProcessing', () => {
  let unsubscribe: jest.Mock;
  let addListener: jest.Mock;
  let navigation: { addListener: jest.Mock };

  beforeEach(() => {
    unsubscribe = jest.fn();
    addListener = jest.fn(() => unsubscribe);
    navigation = { addListener };
  });

  const registeredListener = (): BeforeRemoveListener =>
    addListener.mock.calls[0][1] as BeforeRemoveListener;

  it('prevents leaving the screen while processing', () => {
    renderHook(() =>
      usePreventBackWhileProcessing({ navigation, isProcessing: true }),
    );

    const preventDefault = jest.fn();
    registeredListener()({ preventDefault });

    expect(addListener).toHaveBeenCalledWith(
      'beforeRemove',
      expect.any(Function),
    );
    expect(preventDefault).toHaveBeenCalledTimes(1);
  });

  it('does not listen for removal when not processing', () => {
    renderHook(() =>
      usePreventBackWhileProcessing({ navigation, isProcessing: false }),
    );

    expect(addListener).not.toHaveBeenCalled();
  });

  it('stops preventing removal once processing finishes', () => {
    const { rerender } = renderHook(
      ({ isProcessing }: { isProcessing: boolean }) =>
        usePreventBackWhileProcessing({ navigation, isProcessing }),
      { initialProps: { isProcessing: true } },
    );

    rerender({ isProcessing: false });

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('removes the listener on unmount', () => {
    const { unmount } = renderHook(() =>
      usePreventBackWhileProcessing({ navigation, isProcessing: true }),
    );

    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});

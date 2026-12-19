import { useEffect } from 'react';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { AppStackParamList } from '@shared/presentation';

interface UsePreventBackWhileProcessingOptions {
  navigation: Pick<StackNavigationProp<AppStackParamList>, 'addListener'>;
  isProcessing: boolean;
}

export const usePreventBackWhileProcessing = ({
  navigation,
  isProcessing,
}: UsePreventBackWhileProcessingOptions): void => {
  useEffect(
    () =>
      isProcessing
        ? navigation.addListener('beforeRemove', event =>
            event.preventDefault(),
          )
        : undefined,
    [navigation, isProcessing],
  );
};

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

require('react-native-gesture-handler/jestSetup');

jest.mock('react-native-reanimated', () =>
  require('react-native-reanimated/mock'),
);

jest.mock('react-native-keyboard-controller', () =>
  require('react-native-keyboard-controller/jest'),
);

jest.mock(
  './src/contexts/contacts/infrastructure/native/NativeContacts/NativeContacts',
  () =>
    require('./src/core/testing/mockContactsModule/mockContactsModule')
      .contactsSpecMock,
);

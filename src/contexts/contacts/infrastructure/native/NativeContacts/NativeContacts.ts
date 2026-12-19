import { TurboModuleRegistry, type TurboModule } from 'react-native';

/**
 * TurboModule spec for the native ContactsModule.
 * Codegen generates the native interfaces (iOS and Android) from this file.
 */
export interface ContactsPermissionDTO {
  granted: boolean;
  canAskAgain: boolean;
}

export interface ContactDTO {
  id: string;
  name: string;
  phoneNumber: string;
}

export interface Spec extends TurboModule {
  requestPermission(): Promise<ContactsPermissionDTO>;
  getContacts(): Promise<ReadonlyArray<ContactDTO>>;
}

export default TurboModuleRegistry.get<Spec>('ContactsModule');

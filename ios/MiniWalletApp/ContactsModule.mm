#import "ContactsModule.h"
#import "ContactsMapper.h"
#import <Contacts/Contacts.h>
#import <ReactCommon/RCTTurboModule.h>

@implementation ContactsModule

RCT_EXPORT_MODULE();

- (void)requestPermission:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  CNContactStore *store = [[CNContactStore alloc] init];

  CNAuthorizationStatus status = [CNContactStore authorizationStatusForEntityType:CNEntityTypeContacts];

  if (status == CNAuthorizationStatusAuthorized) {
    resolve(@{
      @"granted": @YES,
      @"canAskAgain": @YES
    });
    return;
  }

  [store requestAccessForEntityType:CNEntityTypeContacts completionHandler:^(BOOL granted, NSError * _Nullable error) {
    if (error) {
      reject(@"E_CONTACTS_ERROR", @"Error requesting permission", error);
      return;
    }

    resolve(@{
      @"granted": @(granted),
      @"canAskAgain": @YES
    });
  }];
}

- (void)getContacts:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  CNContactStore *store = [[CNContactStore alloc] init];

  CNAuthorizationStatus status = [CNContactStore authorizationStatusForEntityType:CNEntityTypeContacts];

  if (status != CNAuthorizationStatusAuthorized) {
    reject(@"E_PERMISSION_DENIED", @"READ_CONTACTS permission not granted", nil);
    return;
  }

  NSArray *keys = @[CNContactGivenNameKey, CNContactFamilyNameKey, CNContactPhoneNumbersKey];
  CNContactFetchRequest *request = [[CNContactFetchRequest alloc] initWithKeysToFetch:keys];

  NSMutableArray *contactsArray = [NSMutableArray array];
  NSMutableSet *addedIds = [NSMutableSet set];

  NSError *error = nil;
  [store enumerateContactsWithFetchRequest:request error:&error usingBlock:^(CNContact * _Nonnull contact, BOOL * _Nonnull stop) {
    if (contactsArray.count >= 100) {
      *stop = YES;
      return;
    }

    if (contact.phoneNumbers.count > 0) {
      NSString *contactId = contact.identifier;

      if ([addedIds containsObject:contactId]) {
        return;
      }

      [addedIds addObject:contactId];

      NSDictionary *contactDict = [ContactsMapper contactDictionaryForContact:contact];
      if (contactDict) {
        [contactsArray addObject:contactDict];
      }
    }
  }];

  if (error) {
    reject(@"E_CONTACTS_ERROR", [NSString stringWithFormat:@"Error fetching contacts: %@", error.localizedDescription], error);
    return;
  }

  resolve(contactsArray);
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:(const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeContactsSpecJSI>(params);
}

@end

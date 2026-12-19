#import "ContactsMapper.h"

@implementation ContactsMapper

+ (nullable NSDictionary *)contactDictionaryForContact:(CNContact *)contact
{
  NSString *cleanedPhone = [self normalizedPhoneNumber:contact.phoneNumbers.firstObject.value.stringValue ?: @""];
  if (cleanedPhone.length == 0) {
    return nil;
  }

  NSString *fullName = [[NSString stringWithFormat:@"%@ %@", contact.givenName ?: @"", contact.familyName ?: @""] stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceCharacterSet]];

  return @{
    @"id": contact.identifier,
    @"name": fullName.length == 0 ? @"Unknown" : fullName,
    @"phoneNumber": cleanedPhone
  };
}

+ (NSString *)normalizedPhoneNumber:(NSString *)rawPhoneNumber
{
  NSCharacterSet *allowedCharacters = [NSCharacterSet characterSetWithCharactersInString:@"0123456789+"];
  return [[rawPhoneNumber componentsSeparatedByCharactersInSet:[allowedCharacters invertedSet]] componentsJoinedByString:@""];
}

@end

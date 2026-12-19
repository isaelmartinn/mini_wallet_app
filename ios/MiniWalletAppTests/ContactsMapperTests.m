#import <Contacts/Contacts.h>
#import <XCTest/XCTest.h>

#import "../MiniWalletApp/ContactsMapper.h"

@interface ContactsMapperTests : XCTestCase

@end

@implementation ContactsMapperTests

- (CNMutableContact *)contactWithGivenName:(NSString *)givenName familyName:(NSString *)familyName phoneNumber:(NSString *)phoneNumber
{
  CNMutableContact *contact = [[CNMutableContact alloc] init];
  contact.givenName = givenName;
  contact.familyName = familyName;
  if (phoneNumber) {
    CNLabeledValue<CNPhoneNumber *> *phone = [CNLabeledValue labeledValueWithLabel:CNLabelPhoneNumberMobile value:[CNPhoneNumber phoneNumberWithStringValue:phoneNumber]];
    contact.phoneNumbers = @[phone];
  }
  return contact;
}

- (void)testJoinsGivenAndFamilyName
{
  CNMutableContact *contact = [self contactWithGivenName:@"Ana" familyName:@"Lopez" phoneNumber:@"5512345678"];

  XCTAssertEqualObjects([ContactsMapper contactDictionaryForContact:contact][@"name"], @"Ana Lopez");
}

- (void)testUsesGivenNameWhenFamilyNameIsMissing
{
  CNMutableContact *contact = [self contactWithGivenName:@"Ana" familyName:nil phoneNumber:@"5512345678"];

  XCTAssertEqualObjects([ContactsMapper contactDictionaryForContact:contact][@"name"], @"Ana");
}

- (void)testUsesUnknownWhenNameIsEmpty
{
  CNMutableContact *contact = [self contactWithGivenName:@"" familyName:@"" phoneNumber:@"5512345678"];

  XCTAssertEqualObjects([ContactsMapper contactDictionaryForContact:contact][@"name"], @"Unknown");
}

- (void)testCleansPhoneNumberToDigitsAndPlus
{
  CNMutableContact *contact = [self contactWithGivenName:@"Ana" familyName:@"Lopez" phoneNumber:@"+52 (55) 1234-5678"];

  XCTAssertEqualObjects([ContactsMapper contactDictionaryForContact:contact][@"phoneNumber"], @"+525512345678");
}

- (void)testReturnsNilWhenContactHasNoPhoneNumber
{
  CNMutableContact *contact = [self contactWithGivenName:@"Ana" familyName:@"Lopez" phoneNumber:nil];

  XCTAssertNil([ContactsMapper contactDictionaryForContact:contact]);
}

- (void)testReturnsNilWhenPhoneNumberHasNoDigits
{
  CNMutableContact *contact = [self contactWithGivenName:@"Ana" familyName:@"Lopez" phoneNumber:@"call me"];

  XCTAssertNil([ContactsMapper contactDictionaryForContact:contact]);
}

- (void)testNormalizedPhoneNumberDropsLettersAndSymbols
{
  XCTAssertEqualObjects([ContactsMapper normalizedPhoneNumber:@"+1 (800) 555-0100 ext. 7"], @"+180055501007");
}

@end

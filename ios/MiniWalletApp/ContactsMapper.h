#import <Contacts/Contacts.h>
#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface ContactsMapper : NSObject

+ (nullable NSDictionary *)contactDictionaryForContact:(CNContact *)contact;
+ (NSString *)normalizedPhoneNumber:(NSString *)rawPhoneNumber;

@end

NS_ASSUME_NONNULL_END

#import "SceneDelegate.h"

#import <RCTAppDependencyProvider.h>
#import <React/RCTBundleURLProvider.h>
#import <React/RCTLinkingManager.h>
#import <RCTDefaultReactNativeFactoryDelegate.h>
#import <RCTReactNativeFactory.h>

@interface ReactNativeDelegate : RCTDefaultReactNativeFactoryDelegate
@end

@implementation ReactNativeDelegate

- (NSURL *)bundleURL
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

@end

@implementation SceneDelegate {
  ReactNativeDelegate *_reactNativeDelegate;
  RCTReactNativeFactory *_reactNativeFactory;
}

- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)connectionOptions
{
  UIWindowScene *windowScene = (UIWindowScene *)scene;
  if (![windowScene isKindOfClass:[UIWindowScene class]]) {
    return;
  }

  _reactNativeDelegate = [ReactNativeDelegate new];
  _reactNativeDelegate.dependencyProvider = [RCTAppDependencyProvider new];
  _reactNativeFactory = [[RCTReactNativeFactory alloc] initWithDelegate:_reactNativeDelegate];

  self.window = [[UIWindow alloc] initWithWindowScene:windowScene];

  NSDictionary *initialProps = @{};

  [_reactNativeFactory startReactNativeWithModuleName:@"MiniWalletApp"
                                             inWindow:self.window
                                    initialProperties:initialProps
                                        launchOptions:nil];
}

- (void)scene:(UIScene *)scene openURLContexts:(NSSet<UIOpenURLContext *> *)URLContexts
{
  [RCTLinkingManager scene:scene openURLContexts:URLContexts];
}

- (void)scene:(UIScene *)scene continueUserActivity:(NSUserActivity *)userActivity
{
  [RCTLinkingManager scene:scene continueUserActivity:userActivity];
}

@end

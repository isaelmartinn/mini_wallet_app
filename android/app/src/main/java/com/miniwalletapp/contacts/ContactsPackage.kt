package com.miniwalletapp.contacts

import com.facebook.react.TurboReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class ContactsPackage : TurboReactPackage() {
    override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
        if (name == NativeContactsSpec.NAME) ContactsModule(reactContext) else null

    override fun getReactModuleInfoProvider(): ReactModuleInfoProvider =
        ReactModuleInfoProvider {
            mapOf(
                NativeContactsSpec.NAME to ReactModuleInfo(
                    NativeContactsSpec.NAME,
                    ContactsModule::class.java.name,
                    false,
                    false,
                    true,
                    false,
                    true,
                ),
            )
        }
}

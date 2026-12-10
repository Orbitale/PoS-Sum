package com.orbitale.pos_sum

import android.content.Context
import android.os.Build
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.activity.enableEdgeToEdge
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : TauriActivity() {
  // Lets the frontend know how the app was installed (see src/lib/updates/index.ts),
  // to modify the "update URL" for the Play Store or the website when a new version is available.
  override fun onWebViewCreate(webView: WebView) {
    webView.addJavascriptInterface(InstallSource(applicationContext), "PosSumInstallSource")
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)

    // Allow content to extend under the system bars
    WindowCompat.setDecorFitsSystemWindows(window, false)

    // Get the insets controller to manage system UI
    val windowInsetsController = WindowCompat.getInsetsController(window, window.decorView)

    // Hide both status bar and navigation bar
    windowInsetsController.apply {
      hide(WindowInsetsCompat.Type.systemBars())
      systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }

    // Bars are made transparent by enableEdgeToEdge(): setting their color is deprecated since Android 15.

    // Handle display cutout (notch). "ALWAYS" is the default behaviour since Android 15,
    // "SHORT_EDGES" is deprecated there but is the only option before Android 11.
    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
      window.attributes.layoutInDisplayCutoutMode =
              android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
    } else if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.P) {
      @Suppress("DEPRECATION")
      window.attributes.layoutInDisplayCutoutMode =
              android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
    }
  }
}

class InstallSource(private val context: Context) {
  /** Package name of the app that installed PoS-Sum ("com.android.vending" for the Play Store), or "" when unknown or installed manually. */
  @JavascriptInterface
  fun installer(): String = try {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      context.packageManager.getInstallSourceInfo(context.packageName).installingPackageName
    } else {
      @Suppress("DEPRECATION")
      context.packageManager.getInstallerPackageName(context.packageName)
    }
  } catch (e: Exception) {
    null
  } ?: ""
}

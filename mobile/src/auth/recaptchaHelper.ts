/**
 * Decides whether the native react-native-recaptcha-that-works WebView modal should be used.
 * react-native-webview is unsupported on Expo Web, so web skips the modal.
 */
export function shouldUseNativeRecaptchaModal(platformOS: string, siteKey: string): boolean {
  if (platformOS === 'web') {
    return false
  }
  return Boolean(siteKey.trim())
}

import { Alert, Platform } from 'react-native'

/**
 * Cross-platform confirmation dialog: uses window.confirm on Expo Web
 * (where React Native Alert.alert is a no-op) and Alert.alert on native.
 */
export function confirmAction(options: {
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
  onConfirm: () => void | Promise<void>
}): void {
  const {
    title,
    message,
    confirmLabel,
    cancelLabel = 'Anuluj',
    destructive = false,
    onConfirm,
  } = options

  if (Platform.OS === 'web' && typeof globalThis.confirm === 'function') {
    if (globalThis.confirm(`${title}\n\n${message}`)) {
      void onConfirm()
    }
    return
  }

  Alert.alert(title, message, [
    { text: cancelLabel, style: 'cancel' },
    {
      text: confirmLabel,
      style: destructive ? 'destructive' : 'default',
      onPress: () => {
        void onConfirm()
      },
    },
  ])
}

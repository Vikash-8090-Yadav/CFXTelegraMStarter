import { useEffect, useMemo } from 'react';
import WebApp from '@twa-dev/sdk';

export function useTelegram() {
  useEffect(() => {
    WebApp.ready();
    WebApp.expand();
    WebApp.enableClosingConfirmation();
  }, []);

  return useMemo(
    () => ({
      webApp: WebApp,
      user: WebApp.initDataUnsafe.user,
      initData: WebApp.initData,
      colorScheme: WebApp.colorScheme,
      themeParams: WebApp.themeParams,
      platform: WebApp.platform,
      haptic: WebApp.HapticFeedback,
      close: () => WebApp.close(),
    }),
    [],
  );
}

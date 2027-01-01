import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { AdMob, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';
import { getAdsConfig } from '../utils/adsConfig';

interface AdBannerProps {
  hidden?: boolean;
}

export function AdBanner({ hidden = false }: AdBannerProps) {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let cancelled = false;
    (async () => {
      try {
        await AdMob.initialize();
        if (cancelled) return;
        if (hidden) {
          await AdMob.hideBanner().catch(() => {});
          return;
        }
        await AdMob.showBanner({
          adId: getAdsConfig().admobBannerId,
          adSize: BannerAdSize.ADAPTIVE_BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          margin: 56,
          isTesting: false,
        });
      } catch (e) {
        console.warn('Banner do AdMob', e);
      }
    })();
    return () => { cancelled = true; };
  }, [hidden]);

  return null;
}

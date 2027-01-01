import { useEffect } from 'react';

export function AdBanner({ hidden = false }: { hidden?: boolean }) {
  useEffect(() => {
    if (hidden) return;
    try {
      const w = window as any;
      if (w.adsbygoogle) {
        w.adsbygoogle.push({});
      }
    } catch (e) {
      console.warn('AdSense', e);
    }
  }, [hidden]);

  if (hidden) return null;

  return (
    <div style={{ textAlign: 'center', margin: '10px 0', minHeight: '90px' }}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-2366570342451777"
        data-ad-slot="1234567890"
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    adsbygoogle: any[];
  }
}

interface AdSenseProps {
  adSlot: string;
  adFormat?: 'auto' | 'autorelaxed';
  className?: string;
}

export const AdSense = ({ adSlot, adFormat = 'auto', className = '' }: AdSenseProps) => {
  const adRef = useRef<HTMLDivElement>(null);
  const [adLoaded, setAdLoaded] = useState(false);

  useEffect(() => {
    if (adLoaded) return;
    
    let timeout: ReturnType<typeof setTimeout>;
    
    const initAd = () => {
      if (adRef.current && adRef.current.offsetWidth > 0) {
        const ins = adRef.current.querySelector('ins.adsbygoogle');
        if (ins) {
          if (ins.hasAttribute('data-ad-initialized') || ins.hasAttribute('data-adsbygoogle-status')) {
            setAdLoaded(true);
            return;
          }
          try {
            ins.setAttribute('data-ad-initialized', 'true');
            (window.adsbygoogle = window.adsbygoogle || []).push({});
            setAdLoaded(true);
          } catch (e) {
            console.error('AdSense error:', e);
          }
        }
      } else if (!adLoaded) {
        timeout = setTimeout(initAd, 500);
      }
    };

    timeout = setTimeout(initAd, 200);

    return () => {
      clearTimeout(timeout);
    };
  }, [adLoaded]);

  return (
    <div ref={adRef} className={`w-full min-w-[250px] min-h-[50px] overflow-hidden ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-8024371416190172"
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-full-width-responsive="true"
      />
    </div>
  );
};

export const DisplayAd = ({ className }: { className?: string }) => (
  <AdSense adSlot="2866007221" adFormat="auto" className={className} />
);

export const AutorelaxedAd = ({ className }: { className?: string }) => (
  <AdSense adSlot="1169782177" adFormat="autorelaxed" className={className} />
);

export const InArticleAd = ({ className = '' }: { className?: string }) => {
  const adRef = useRef<HTMLDivElement>(null);
  const [adLoaded, setAdLoaded] = useState(false);

  useEffect(() => {
    if (adLoaded) return;
    let timeout: ReturnType<typeof setTimeout>;
    
    const initAd = () => {
      if (adRef.current && adRef.current.offsetWidth > 0) {
        const ins = adRef.current.querySelector('ins.adsbygoogle');
        if (ins) {
          if (ins.hasAttribute('data-ad-initialized') || ins.hasAttribute('data-adsbygoogle-status')) {
            setAdLoaded(true);
            return;
          }
          try {
            ins.setAttribute('data-ad-initialized', 'true');
            (window.adsbygoogle = window.adsbygoogle || []).push({});
            setAdLoaded(true);
          } catch (e) {
            console.error('AdSense error:', e);
          }
        }
      } else if (!adLoaded) {
        timeout = setTimeout(initAd, 500);
      }
    };

    timeout = setTimeout(initAd, 200);
    return () => clearTimeout(timeout);
  }, [adLoaded]);

  return (
    <div ref={adRef} className={`w-full min-w-[250px] min-h-[50px] overflow-hidden ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', textAlign: 'center' }}
        data-ad-layout="in-article"
        data-ad-format="fluid"
        data-ad-client="ca-pub-8024371416190172"
        data-ad-slot="3520613341"
      />
    </div>
  );
};

export const InFeedAd = ({ className = '' }: { className?: string }) => {
  const adRef = useRef<HTMLDivElement>(null);
  const [adLoaded, setAdLoaded] = useState(false);

  useEffect(() => {
    if (adLoaded) return;
    let timeout: ReturnType<typeof setTimeout>;
    
    const initAd = () => {
      if (adRef.current && adRef.current.offsetWidth > 0) {
        const ins = adRef.current.querySelector('ins.adsbygoogle');
        if (ins) {
          if (ins.hasAttribute('data-ad-initialized') || ins.hasAttribute('data-adsbygoogle-status')) {
            setAdLoaded(true);
            return;
          }
          try {
            ins.setAttribute('data-ad-initialized', 'true');
            (window.adsbygoogle = window.adsbygoogle || []).push({});
            setAdLoaded(true);
          } catch (e) {
            console.error('AdSense error:', e);
          }
        }
      } else if (!adLoaded) {
        timeout = setTimeout(initAd, 500);
      }
    };

    timeout = setTimeout(initAd, 200);
    return () => clearTimeout(timeout);
  }, [adLoaded]);

  return (
    <div ref={adRef} className={`w-full min-w-[250px] min-h-[50px] overflow-hidden ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-format="fluid"
        data-ad-layout-key="+1w+rz-i-q+3f"
        data-ad-client="ca-pub-8024371416190172"
        data-ad-slot="3795945511"
      />
    </div>
  );
};

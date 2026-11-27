"use client";

import { useEffect } from "react";

export default function AdBanner({ slot, className = "" }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const adSlot = slot || process.env.NEXT_PUBLIC_ADSENSE_HOME_SLOT;

  useEffect(() => {
    if (!client || !adSlot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      console.error("AdSense could not initialize this placement.", error);
    }
  }, [adSlot, client]);

  if (!client || !adSlot) {
    return (
      <aside className={`ad-banner ${className}`} aria-label="Advertisement placement">
        <span>ADVERTISEMENT</span>
        <strong>Your next great idea could live here.</strong>
        <small>Ad space · 728 × 90</small>
      </aside>
    );
  }

  return (
    <aside className={`ad-banner ad-banner-live ${className}`} aria-label="Advertisement">
      <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={client}
        data-ad-slot={adSlot} data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}

"use client";

import type { SyntheticEvent } from "react";

const BOT_UA_PATTERN =
  /bot|crawler|spider|scraper|curl|wget|python|scrapy|headless|phantom|slimer|puppeteer|playwright|httpclient|axios|node-fetch/i;

let listenersBound = false;
let hasTrustedHumanGesture = false;

function markTrustedGesture(event: Event) {
  if (event.isTrusted) {
    hasTrustedHumanGesture = true;
  }
}

export function initHumanInteractionGuard(): void {
  if (typeof window === "undefined" || listenersBound) return;
  listenersBound = true;
  window.addEventListener("pointerdown", markTrustedGesture, { passive: true, capture: true });
  window.addEventListener("touchstart", markTrustedGesture, { passive: true, capture: true });
  window.addEventListener("keydown", markTrustedGesture, { passive: true, capture: true });
}

export function isVerifiedHumanAction(event?: SyntheticEvent | Event): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  if (navigator.webdriver === true) {
    return false;
  }

  if (BOT_UA_PATTERN.test(navigator.userAgent)) {
    return false;
  }

  const nativeEvent =
    event && "nativeEvent" in event ? event.nativeEvent : event;

  if (!nativeEvent || nativeEvent.isTrusted !== true) {
    return false;
  }

  return hasTrustedHumanGesture || nativeEvent.isTrusted === true;
}

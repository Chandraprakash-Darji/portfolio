type TrackData = Record<string, string | number>;

export const trackEvent = (name: string, data?: TrackData): void => {
  if (typeof window === 'undefined') return;
  window.umami?.track(name, data);
};

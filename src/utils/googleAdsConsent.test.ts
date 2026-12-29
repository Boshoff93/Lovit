import {
  reportConversion,
  reportPageViewConversion,
  reportPurchaseConversion,
} from "./googleAds";

test("private agent documents never report conversions after opt-in", async () => {
  const host = window as any;
  host.Cookiebot = {
    hasResponse: true,
    consent: { statistics: true, marketing: true },
  };
  host.gtag = jest.fn();
  document.documentElement.setAttribute("data-gruvi-private", "");
  try {
    await reportPageViewConversion();
    await reportConversion({ sendTo: "test-conversion" });
    expect(host.gtag).not.toHaveBeenCalled();
  } finally {
    document.documentElement.removeAttribute("data-gruvi-private");
  }
});

test("declining marketing skips conversion reporting without blocking the caller", async () => {
  const host = window as any;
  host.Cookiebot = {
    hasResponse: true,
    consent: { statistics: true, marketing: false },
  };
  host.gtag = jest.fn();
  await reportConversion({ sendTo: "test-conversion" });
  await reportPurchaseConversion();
  await reportPageViewConversion();
  expect(host.gtag).not.toHaveBeenCalled();
});

test("conversion reporting can run after marketing consent", async () => {
  const host = window as any;
  host.Cookiebot = {
    hasResponse: true,
    consent: { statistics: true, marketing: true },
  };
  host.gtag = jest.fn((_command: string, _event: string, params: any) =>
    params?.event_callback?.(),
  );
  await reportConversion({ sendTo: "test-conversion" });
  expect(host.gtag).toHaveBeenCalledWith(
    "event",
    "conversion",
    expect.objectContaining({ send_to: "test-conversion" }),
  );
});

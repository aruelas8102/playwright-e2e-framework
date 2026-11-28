export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}

let sequence = 0;

/** Unique suffix so tests running in parallel never collide on the same data. */
export function uniqueId(): string {
  sequence += 1;
  return `${Date.now()}-${process.pid}-${sequence}`;
}

/**
 * Test data builder with sensible defaults.
 * A test only overrides the fields it cares about: buildBooking({ totalprice: 0 }).
 */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: `QA-${uniqueId()}`,
    lastname: 'Automation',
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2026-03-01', checkout: '2026-03-05' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

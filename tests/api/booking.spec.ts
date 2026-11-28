import { test, expect } from '../../src/fixtures';
import { env } from '../../src/config/env';
import { buildBooking, type Booking } from '../../src/data/bookingFactory';

/** Light contract check: the fields and types the consumers depend on. */
function expectBookingContract(body: unknown): asserts body is Booking {
  expect(body).toEqual(
    expect.objectContaining({
      firstname: expect.any(String),
      lastname: expect.any(String),
      totalprice: expect.any(Number),
      depositpaid: expect.any(Boolean),
      bookingdates: { checkin: expect.any(String), checkout: expect.any(String) },
    }),
  );
}

test.describe('Booking API', { tag: '@api' }, () => {
  test('creates a booking and reads it back', async ({ bookingClient, booking }) => {
    const res = await bookingClient.get(booking.bookingid);

    await expect(res).toBeOK();
    const body: unknown = await res.json();
    expectBookingContract(body);
    expect(body).toEqual(booking.booking);
  });

  test('finds a booking by guest name', async ({ bookingClient, booking }) => {
    const res = await bookingClient.findByName(booking.booking.firstname, booking.booking.lastname);

    await expect(res).toBeOK();
    const ids = ((await res.json()) as { bookingid: number }[]).map(b => b.bookingid);
    expect(ids).toContain(booking.bookingid);
  });

  test('updates the price with a valid token', async ({ bookingClient, booking, authToken }) => {
    const res = await bookingClient.patch(booking.bookingid, { totalprice: 999 }, authToken);

    await expect(res).toBeOK();
    expect(await res.json()).toMatchObject({ ...booking.booking, totalprice: 999 });
  });

  test('rejects an update without a token (403)', async ({ bookingClient, booking }) => {
    const res = await bookingClient.patch(booking.bookingid, { totalprice: 1 });
    expect(res.status()).toBe(403);

    // And the data did not change.
    const after = await bookingClient.get(booking.bookingid);
    expect((await after.json()).totalprice).toBe(booking.booking.totalprice);
  });

  test('deleted booking is no longer found (404)', async ({ bookingClient, booking, authToken }) => {
    const del = await bookingClient.delete(booking.bookingid, authToken);
    expect(del.status()).toBe(201); // this API answers 201 on delete

    const res = await bookingClient.get(booking.bookingid);
    expect(res.status()).toBe(404);
  });

  test('does not return a token for bad credentials', async ({ request }) => {
    const res = await request.post('/auth', { data: { username: env.bookerUsername, password: 'wrong' } });

    // Known API quirk: it answers 200 with a reason instead of 401. The test documents it.
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ reason: 'Bad credentials' });
  });

  test('creates bookings with different data sets', async ({ bookingClient, authToken }) => {
    const variations: Partial<Booking>[] = [
      { totalprice: 0, depositpaid: false },
      { additionalneeds: '' },
      { lastname: 'Núñez-Ölmez' }, // non-ASCII characters
    ];

    for (const overrides of variations) {
      const data = buildBooking(overrides);
      const created = await bookingClient.create(data);
      expect.soft(created.booking).toEqual(data);
      await bookingClient.delete(created.bookingid, authToken);
    }
  });
});

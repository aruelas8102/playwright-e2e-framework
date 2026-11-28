import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { Booking } from '../data/bookingFactory';

export interface CreatedBooking {
  bookingid: number;
  booking: Booking;
}

/** Thin client for the Restful Booker API. Tests read like business steps, not HTTP calls. */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  async createToken(username: string, password: string): Promise<string> {
    const res = await this.request.post('/auth', { data: { username, password } });
    await expect(res).toBeOK();
    const body = (await res.json()) as { token?: string; reason?: string };
    if (!body.token) throw new Error(`Authentication failed: ${body.reason ?? 'no token returned'}`);
    return body.token;
  }

  async create(booking: Booking): Promise<CreatedBooking> {
    const res = await this.request.post('/booking', { data: booking });
    await expect(res).toBeOK();
    return (await res.json()) as CreatedBooking;
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  findByName(firstname: string, lastname: string): Promise<APIResponse> {
    return this.request.get('/booking', { params: { firstname, lastname } });
  }

  patch(id: number, changes: Partial<Booking>, token?: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, {
      data: changes,
      headers: token ? { Cookie: `token=${token}` } : {},
    });
  }

  delete(id: number, token: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: { Cookie: `token=${token}` } });
  }
}

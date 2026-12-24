import { afterEach, expect, it, vi } from 'vitest';
import { createEventBus } from './index';

interface Events {
  ping: { count: number };
  pong: string;
}

afterEach(() => vi.unstubAllGlobals());

it('calls only the subscribers of the topic', async () => {
  const bus = createEventBus<Events>();
  const onPing = vi.fn();
  const onPong = vi.fn();
  bus.subscribe('ping', onPing);
  bus.subscribe('pong', onPong);
  await bus.publish('ping', { count: 1 });
  expect(onPing).toHaveBeenCalledWith({ count: 1 });
  expect(onPong).not.toHaveBeenCalled();
});

it('stops after unsubscribing', async () => {
  const bus = createEventBus<Events>();
  const onPong = vi.fn();
  bus.subscribe('pong', onPong)();
  await bus.publish('pong', 'late');
  expect(onPong).not.toHaveBeenCalled();
});

it('delivers to peers and receives from them', async () => {
  const receiver = createEventBus<Events>();
  const onPong = vi.fn();
  receiver.subscribe('pong', onPong);
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    receiver.receive(JSON.parse(String(init.body)));
    return new Response(null, { status: 204 });
  });
  await createEventBus<Events>({ peers: ['http://peer'] }).publish('pong', 'hello');
  expect(onPong).toHaveBeenCalledWith('hello');
});

it('survives a peer that is down', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.stubGlobal('fetch', () => Promise.reject(new Error('refused')));
  await expect(createEventBus<Events>({ peers: ['http://peer'] }).publish('pong', 'x')).resolves.toBeUndefined();
});

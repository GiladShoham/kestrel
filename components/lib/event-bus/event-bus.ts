/** An event as it travels between services. */
export interface EventEnvelope {
  topic: string;
  payload: unknown;
}

export interface EventBusOptions {
  /** Base addresses of the services that receive every published event on `POST /events`. */
  peers?: string[];
  /** Bearer token sent with each delivery. */
  token?: string;
}

/** Publishes and receives events. `Events` maps each topic to its payload type. */
export interface EventBus<Events> {
  /** Calls local subscribers, then delivers to the peers. Never rejects: a peer that is down misses the event. */
  publish<Topic extends keyof Events & string>(topic: Topic, payload: Events[Topic]): Promise<void>;
  /** Listens to a topic, whether the event is local or came from a peer. Returns an unsubscribe function. */
  subscribe<Topic extends keyof Events & string>(topic: Topic, handler: (payload: Events[Topic]) => void): () => void;
  /** Hands an event that arrived over HTTP to the local subscribers. */
  receive(envelope: EventEnvelope): void;
}

type Handler = (payload: never) => void;

/** Creates the event bus of one service. */
export function createEventBus<Events>({ peers = [], token }: EventBusOptions = {}): EventBus<Events> {
  const handlers = new Map<string, Set<Handler>>();

  function notify({ topic, payload }: EventEnvelope) {
    for (const handler of handlers.get(topic) ?? []) handler(payload as never);
  }

  async function deliver(peer: string, envelope: EventEnvelope) {
    try {
      await fetch(`${peer}/events`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
        body: JSON.stringify(envelope),
      });
    } catch {
      console.warn(`Event ${envelope.topic} did not reach ${peer}`);
    }
  }

  return {
    async publish(topic, payload) {
      const envelope = { topic, payload };
      notify(envelope);
      await Promise.all(peers.map((peer) => deliver(peer, envelope)));
    },
    subscribe(topic, handler) {
      const topicHandlers = handlers.get(topic) ?? new Set();
      handlers.set(topic, topicHandlers.add(handler));
      return () => topicHandlers.delete(handler);
    },
    receive: notify,
  };
}

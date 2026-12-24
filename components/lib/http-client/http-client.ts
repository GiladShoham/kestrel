export type QueryParams = Record<string, string | number | undefined>;

/** How to reach a service. Every typed service client accepts these. */
export interface ClientOptions {
  /** Address of the service, such as `/api/orders` or `http://127.0.0.1:4713`. */
  baseUrl: string;
  /** Bearer token for calls between services. The browser relies on its session cookie. */
  token?: string;
}

export interface HttpClient {
  get<Result>(path: string, query?: QueryParams): Promise<Result>;
  post<Result>(path: string, body?: unknown): Promise<Result>;
  patch<Result>(path: string, body: unknown): Promise<Result>;
  /** Listens to a server-sent event stream. Returns a function that closes it. Browser only. */
  stream<Message>(path: string, onMessage: (message: Message) => void): () => void;
}

/** A response outside the 2xx range. `message` is the reason given by the service. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/** Creates a JSON client for one service. Failed responses throw an `HttpError`. */
export function createHttpClient({ baseUrl, token }: ClientOptions): HttpClient {
  async function send<Result>(method: string, path: string, body?: unknown): Promise<Result> {
    const response = await fetch(baseUrl + path, {
      method,
      headers: {
        ...(body !== undefined && { 'content-type': 'application/json' }),
        ...(token && { authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) throw new HttpError(response.status, await readReason(response));
    return (await response.json()) as Result;
  }

  return {
    get: (path, query) => send('GET', path + toQueryString(query)),
    post: (path, body) => send('POST', path, body),
    patch: (path, body) => send('PATCH', path, body),
    stream(path, onMessage) {
      const source = new EventSource(baseUrl + path);
      source.onmessage = (event: MessageEvent<string>) => onMessage(JSON.parse(event.data));
      return () => source.close();
    },
  };
}

function toQueryString(query: QueryParams = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value));
  }
  return params.size > 0 ? `?${params}` : '';
}

async function readReason(response: Response): Promise<string> {
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  return body?.error ?? `Request failed with status ${response.status}`;
}

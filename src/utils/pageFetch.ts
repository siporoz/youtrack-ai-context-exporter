type PageFetchSuccessResponse = {
  type: "YT_AI_CONTEXT_EXPORTER_FETCH_RESPONSE";
  id: string;
  ok: true;
  data: unknown;
};

type PageFetchErrorResponse = {
  type: "YT_AI_CONTEXT_EXPORTER_FETCH_RESPONSE";
  id: string;
  ok: false;
  error: string;
};

type PageFetchResponse = PageFetchSuccessResponse | PageFetchErrorResponse;

const REQUEST_TYPE = "YT_AI_CONTEXT_EXPORTER_FETCH";
const RESPONSE_TYPE = "YT_AI_CONTEXT_EXPORTER_FETCH_RESPONSE";
const REQUEST_TIMEOUT_MS = 15000;

export async function pageFetchJson<T>(url: string, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const id = crypto.randomUUID();
    const timeout = window.setTimeout(() => {
      window.removeEventListener("message", handleMessage);
      reject(new Error(`${message}: request timed out`));
    }, REQUEST_TIMEOUT_MS);

    function handleMessage(event: MessageEvent<PageFetchResponse>): void {
      if (event.source !== window || event.data?.type !== RESPONSE_TYPE || event.data.id !== id) {
        return;
      }

      window.clearTimeout(timeout);
      window.removeEventListener("message", handleMessage);

      if (event.data.ok) {
        resolve(event.data.data as T);
        return;
      }

      reject(new Error(`${message}: ${event.data.error}`));
    }

    window.addEventListener("message", handleMessage);
    window.postMessage(
      {
        type: REQUEST_TYPE,
        id,
        url
      },
      window.location.origin
    );
  });
}

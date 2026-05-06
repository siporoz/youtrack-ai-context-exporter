type PageFetchRequest = {
  type: "YT_AI_CONTEXT_EXPORTER_FETCH";
  id: string;
  url: string;
};

const REQUEST_TYPE = "YT_AI_CONTEXT_EXPORTER_FETCH";
const RESPONSE_TYPE = "YT_AI_CONTEXT_EXPORTER_FETCH_RESPONSE";

window.addEventListener("message", (event: MessageEvent<PageFetchRequest>) => {
  if (event.source !== window || event.data?.type !== REQUEST_TYPE) {
    return;
  }

  const { id, url } = event.data;

  void fetchForContentScript(id, url);
});

async function fetchForContentScript(id: string, url: string): Promise<void> {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.origin !== window.location.origin) {
      throw new Error("Cross-origin request rejected");
    }

    const response = await fetch(parsedUrl.href, {
      credentials: "include",
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText}`.trim());
    }

    const data = await response.json();

    window.postMessage(
      {
        type: RESPONSE_TYPE,
        id,
        ok: true,
        data
      },
      window.location.origin
    );
  } catch (error) {
    window.postMessage(
      {
        type: RESPONSE_TYPE,
        id,
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error"
      },
      window.location.origin
    );
  }
}

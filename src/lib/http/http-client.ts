export interface HttpClient {
  post<TResponse, TBody = unknown>(url: string, body: TBody): Promise<TResponse>;
}

class FetchHttpClient implements HttpClient {
  async post<TResponse, TBody = unknown>(url: string, body: TBody): Promise<TResponse> {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const payload = (await response.json()) as TResponse & { error?: string };

    if (!response.ok) {
      throw new Error(payload.error ?? "Request failed.");
    }

    return payload;
  }
}

export const httpClient: HttpClient = new FetchHttpClient();

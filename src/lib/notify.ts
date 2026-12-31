export type Notice = {
  event: "peek" | "chosen";
  name: string;
  present: number;
  gift: number;
  /** How many presents this visitor has looked into, this one included. */
  peeks: number;
};

/** Resolves only when the server accepted the notice; `delivered` is false in local test mode. */
export async function notifyHost(notice: Notice): Promise<{ delivered: boolean }> {
  const response = await fetch("/api/telegram", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(notice),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Notice was not delivered (${response.status})`);
  return (await response.json()) as { delivered: boolean };
}

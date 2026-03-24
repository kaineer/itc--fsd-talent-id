import type { TokensData } from "../lib/tokens/tokens";
import { prepareBaseUrl } from "./backend";

const authUrlBase = prepareBaseUrl({ service: "auth" });

const authUrl = (path: string): string => authUrlBase + path;

export const jsonPost = async (
  path: string,
  body: unknown,
): Promise<TokensData> => {
  const uri = authUrl(path);

  try {
    const resp = await fetch(uri, {
      headers: { "Content-Type": "application/json" },
      method: "POST",
      body: JSON.stringify(body),
    });
    const data = await resp.json();
    return data.data;
  } catch (e) {
    throw new Error(e as string);
  }
};

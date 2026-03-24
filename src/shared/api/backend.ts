import { fetchBaseQuery } from "@reduxjs/toolkit/query";

export const getLocalStorageToken = () => {
  return localStorage.getItem("auth_access");
};

export const prepareHeaders = (headers: Headers) => {
  const token: string | null = getLocalStorageToken();

  if (token !== null) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return headers;
};

export const baseQuery = (baseUrl: string) => {
  return fetchBaseQuery({
    baseUrl,
    prepareHeaders,
  });
};

type ServiceName = "auth" | "bank" | "game" | "reward" | "gateway";

interface AdvancedBaseQuery {
  apiVersion?: string | number;
  service?: ServiceName;
  host?: string;
  protocol?: string;
  port?: number;
}

const getAPIPart = (version: string | number): string => {
  if (typeof version === "number") {
    return "api/v" + String(version);
  }
  return "api/" + version;
};

interface ServiceOpts {
  basePath: string;
  apiVersion?: string | number;
}

const gameOpts: ServiceOpts = { basePath: "game-engine", apiVersion: 2 };

const servicesOpts: { [name: string]: ServiceOpts } = {
  reward: { basePath: "reward-service" },
  origin: gameOpts,
  game: gameOpts,
  auth: { basePath: "authorization-server-service" },
  bank: { basePath: "bank-service" },
};

export const prepareServicePath = (serviceName: ServiceName): string => {
  const service = servicesOpts[serviceName];
  const { basePath, apiVersion = 1 } = service;

  return ["/", basePath, "/", getAPIPart(apiVersion)].map(String).join("");
};

const concat = (...args: string[]) => args.join("");

const prepareServiceUrl = (serviceName: ServiceName = "game"): string => {
  const { VITE_INTERNAL_IP, VITE_EXTERNAL_IP } = import.meta.env;
  const host = VITE_INTERNAL_IP || VITE_EXTERNAL_IP;
  const port = 8080;

  if (serviceName === "gateway") {
    return concat("http://", host, ":", String(port), "/");
  }

  return concat(
    "http://",
    host,
    ":",
    String(port),
    prepareServicePath(serviceName),
  );
};

export const prepareBaseUrl = (opts: AdvancedBaseQuery) => {
  const { service = "game" } = opts;

  return prepareServiceUrl(service);
};

export const advancedBaseQuery = (serviceName?: ServiceName) => {
  return baseQuery(prepareServiceUrl(serviceName));
};

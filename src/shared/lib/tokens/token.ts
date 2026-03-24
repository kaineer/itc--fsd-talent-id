import { jwtDecode } from "jwt-decode";

export interface Token {
  store: () => void;
  isExpired: () => boolean;
  soonExpires: () => boolean;
  msBeforeUpdate: () => number;
  decode: () => unknown;
  drop: () => void;
  toString: () => string;
}

const valueFn =
  <T>(obj: T) =>
  (): T =>
    obj;
const voidFn = valueFn(void 0);
const trueFn = valueFn(true);

const emptyUserdata = {
  sub: "",
  roles: [],
};

export const expiredToken: Token = {
  store: voidFn,
  isExpired: trueFn,
  soonExpires: trueFn,
  msBeforeUpdate: valueFn(0),
  decode: valueFn(emptyUserdata),
  drop: voidFn,
  toString: valueFn(""),
};

const { now } = Date;

// За треть времени до окончания
//   токен уже можно обновить
const msBeforeExpiration = (lifetimeMs: number): number => {
  return lifetimeMs / 3;
};

interface CreateTokenParams {
  token: string | null;
  key: string;
}

const fiveMinutes = 5 * 60 * 1000;

export const createToken = ({ token, key }: CreateTokenParams): Token => {
  const lifetimeKey = key + "/lifetime";
  let loaded = false;

  // Load unless provided
  if (typeof token !== "string") {
    token = localStorage.getItem(key);
    if (token === null) return expiredToken;
    loaded = true;
  }

  const decoded = jwtDecode(token);
  const { exp: expirationTimestamp } = decoded;
  if (typeof expirationTimestamp !== "number") return expiredToken;

  const msExpiration = expirationTimestamp * 1000;

  const lifetimeMs = loaded
    ? Math.max(fiveMinutes, msExpiration - now())
    : msExpiration - now();

  const msUpdateTime = msExpiration - msBeforeExpiration(lifetimeMs);

  const soonExpires = () => {
    return now() > msUpdateTime;
  };

  const store = () => {
    localStorage.setItem(key, token);
    localStorage.setItem(lifetimeKey, String(lifetimeMs));
  };

  if (!loaded) {
    store();
  }

  return {
    store,
    isExpired() {
      return now() > msExpiration;
    },
    soonExpires,
    decode() {
      return decoded;
    },
    drop() {
      localStorage.removeItem(key);
      localStorage.removeItem(lifetimeKey);
    },
    msBeforeUpdate() {
      return Math.max(0, msUpdateTime - now());
    },
    toString() {
      return token;
    },
  };
};

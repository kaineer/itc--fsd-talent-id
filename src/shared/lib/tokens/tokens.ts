import { type Token, createToken, expiredToken } from "./token";

export interface TokensData {
  accessToken: string;
  refreshToken: string;
}

interface TokenContainer {
  access: Token;
  refresh: Token;
}

export enum ActionNames {
  UPDATE_ACCESS_TOKEN = "UPDATE_ACCESS_TOKEN",
  UPDATE_BOTH_TOKENS = "UPDATE_BOTH_TOKENS",
  SCHEDULE_ACCESS_UPDATE = "SCHEDULE_ACCESS_UPDATE",
  LOGOUT = "LOGOUT",
}

const {
  UPDATE_ACCESS_TOKEN,
  UPDATE_BOTH_TOKENS,
  SCHEDULE_ACCESS_UPDATE,
  LOGOUT,
} = ActionNames;

interface TokensAction {
  action: ActionNames;
  timeoutMs?: number;
}

export interface Tokens {
  update: (data: Partial<TokensData>) => void;
  nextAction: () => TokensAction;
  drop: () => void;
  getRefreshToken: () => string | undefined;
  getUsername: () => string;
  getRoles: () => string[];
}

const createAccessToken = (token: string | null = null) => {
  return createToken({ token, key: "auth_access" });
};

const createRefreshToken = (token: string | null = null) => {
  return createToken({ token, key: "auth_refresh" });
};

interface UpdateTokensParams {
  accessToken: string | null;
  refreshToken: string | null;
}

export const createTokens = (): Tokens => {
  const tokens: TokenContainer = {
    access: expiredToken,
    refresh: expiredToken,
  };

  const update = ({
    accessToken,
    refreshToken,
  }: Partial<UpdateTokensParams>) => {
    if (typeof accessToken === "string") {
      tokens.access = createAccessToken(accessToken);
    }
    if (typeof refreshToken === "string") {
      tokens.refresh = createRefreshToken(refreshToken);
    }
  };

  const nextAction = (): TokensAction => {
    const { refresh, access } = tokens;

    if (refresh.isExpired()) {
      return { action: LOGOUT };
    }

    if (refresh.soonExpires()) {
      return { action: UPDATE_BOTH_TOKENS };
    }

    if (access) {
      if (access.soonExpires()) {
        return { action: UPDATE_ACCESS_TOKEN };
      }

      return {
        action: SCHEDULE_ACCESS_UPDATE,
        timeoutMs: access.msBeforeUpdate(),
      };
    }

    return { action: LOGOUT };
  };

  const drop = () => {
    const { refresh, access } = tokens;

    if (access) {
      access.drop();
      tokens.access = expiredToken;
    }

    if (refresh) {
      refresh.drop();
      tokens.refresh = expiredToken;
    }
  };

  const loadTokens = () => {
    tokens.access = createAccessToken();
    tokens.refresh = createRefreshToken();
  };

  const getUsername = (): string => {
    const decoded = tokens.access.decode();
    if (decoded && typeof decoded === "object" && "sub" in decoded) {
      return String(decoded.sub);
    }
    return "";
  };

  const getRoles = (): string[] => {
    const decoded = tokens.access.decode();
    if (decoded && typeof decoded === "object" && "roles" in decoded) {
      return decoded.roles as string[];
    }
    return [];
  };

  const getRefreshToken = () => {
    // Need to reload refresh token
    //   in case it was already dropped
    //   or changed somewhere
    tokens.refresh = createRefreshToken();

    return tokens.refresh?.toString();
  };

  loadTokens();

  return {
    update,
    nextAction,
    drop,
    getUsername,
    getRoles,
    getRefreshToken,
  };
};

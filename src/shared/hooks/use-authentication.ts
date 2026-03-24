import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { authenticationSlice } from "@/entities/user/model/authentication.slice";
import { useGetCurrentUserQuery } from "@/entities/user/api/user.api";

import {
  ActionNames,
  createTokens,
  type TokensData,
} from "../lib/tokens/tokens";
import type { TokenResponseException } from "../lib/errors/token.exception";
import { createPermissions } from "../api/permissions";
import { jsonPost } from "../api/request";

const {
  LOGOUT,
  SCHEDULE_ACCESS_UPDATE,
  UPDATE_ACCESS_TOKEN,
  UPDATE_BOTH_TOKENS,
} = ActionNames;

interface Login {
  (
    username: string,
    password: string,
  ): Promise<TokensData | TokenResponseException>;
}

interface Result {
  username: string | null;
  roles: string[];
  login: Login;
  logout: () => void;
  hasRole: (...args: string[]) => boolean;
  getPermissions: () => ReturnType<typeof createPermissions>;
}

const isToken = (obj: unknown): obj is TokensData => {
  return Boolean(obj && typeof obj === "object" && !("error" in obj));
};

type TimeoutId = ReturnType<typeof setTimeout>;

export const useAuthentication = (flag: boolean = false): Result => {
  const { getUsername, getRoles, getOrganizations } =
    authenticationSlice.selectors;
  const username = useSelector(getUsername);
  const roles = useSelector(getRoles);
  const organizations = useSelector(getOrganizations);

  const { data: currentUser, isLoading: isLoadingCurrentUser } =
    useGetCurrentUserQuery();

  const [timeoutId, setTimeoutId] = useState<TimeoutId | null>(null);

  const {
    logout: logoutAction,
    updateCredentials,
    updateOrganizations,
  } = authenticationSlice.actions;
  const dispatch = useDispatch();

  const tokens = createTokens();

  const doUpdateCredentials = () => {
    dispatch(
      updateCredentials({
        username: tokens.getUsername(),
        roles: tokens.getRoles(),
      }),
    );
  };

  const login = async (username: string, password: string) => {
    const resp: TokensData | TokenResponseException = await jsonPost(
      "/jwt/login",
      { login: username, password },
    );

    if (isToken(resp)) {
      tokens.update(resp);
      doUpdateCredentials();
    }

    return resp;
  };

  const logout = async () => {
    tokens.drop();
    dispatch(logoutAction());
  };

  const hasRole = (...args: string[]): boolean => {
    return Boolean(args.find((r) => roles.includes(r)));
  };

  useEffect(() => {
    if (!username && timeoutId !== null) {
      clearTimeout(timeoutId);
      setTimeoutId(null);
    }
  }, [username]);

  useEffect(() => {
    if (currentUser && !isLoadingCurrentUser) {
      dispatch(updateOrganizations(currentUser?.organizations || []));
    }
  }, [currentUser, isLoadingCurrentUser]);

  useEffect(() => {
    const detectAndApplyNextAction = () => {
      const { action, timeoutMs } = tokens.nextAction();

      const logout = () => {
        tokens.drop();
        doUpdateCredentials();
      };

      const tryToUpdateTokens = async (path: string) => {
        const resp = await jsonPost(path, {
          refreshToken: tokens.getRefreshToken(),
        });

        if (resp) {
          tokens.update(resp);
          doUpdateCredentials();
          detectAndApplyNextAction();
        } else {
          logout();
        }
      };

      const updateAccessToken = () => {
        tryToUpdateTokens("/jwt/token");
      };

      const updateBothTokens = () => {
        tryToUpdateTokens("/jwt/refresh");
      };

      if (action === LOGOUT) {
        logout();
      }

      if (action === SCHEDULE_ACCESS_UPDATE) {
        if (typeof timeoutMs !== "number") {
          throw new Error("timeout should be specified");
        }

        doUpdateCredentials();

        const newTimeoutId: TimeoutId = setTimeout(
          updateAccessToken,
          timeoutMs,
        );
        if (timeoutId !== null) {
          clearTimeout(timeoutId);
        }
        setTimeoutId(newTimeoutId);
      }

      if (action === UPDATE_ACCESS_TOKEN) {
        updateAccessToken();
      }

      if (action === UPDATE_BOTH_TOKENS) {
        updateBothTokens();
      }
    };

    if (flag) {
      detectAndApplyNextAction();
    }
  }, []);

  const getPermissions = () => createPermissions(organizations, hasRole);

  return {
    username,
    roles,
    login,
    logout,
    hasRole,
    getPermissions,
  };
};

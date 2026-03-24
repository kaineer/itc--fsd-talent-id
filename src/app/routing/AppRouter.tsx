import { useAuthentication } from "@/shared/hooks/use-authentication";

import { AnonymousRouter } from "./AnonymousRouter";
import { AuthenticatedRouter } from "./AuthenticatedRouter";

export const AppRouter = () => {
  const { username } = useAuthentication();
  const isAuthenticated = Boolean(username);

  return isAuthenticated ? <AuthenticatedRouter /> : <AnonymousRouter />;
};

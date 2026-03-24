import type { Organization } from "@/entities/user/model/user.types";
import { undefinedUUID } from "../lib/uuid";

interface HasRoleFn {
  (...args: string[]): boolean;
}

export const createPermissions = (
  organizations: Organization[],
  hasRole: HasRoleFn,
) => ({
  get canViewOrganizations() {
    return hasRole("ADMINISTRATOR");
  },
  get canEditOrganizations() {
    return (
      hasRole("ADMINISTRATOR") &&
      Boolean(organizations.find((o) => o.id === undefinedUUID))
    );
  },
  get canViewUsers() {
    return hasRole("ADMINISTRATOR", "GAME_DIZ");
  },
  get canEditUsers() {
    return hasRole("ADMINISTRATOR");
  },
  get canViewMentors() {
    return hasRole("ADMINISTRATOR", "GAME_DIZ");
  },
  get canEditMentors() {
    return hasRole("ADMINISTRATOR");
  },
});

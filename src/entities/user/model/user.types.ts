export type UserId = string;
export type OrganizationId = string;

export interface Organization {
  id: OrganizationId;
  name: string;
  contact: string;
}

export interface User {
  userId: UserId;
  userName: string;
  password: string;
  email: string;
  roles: string[];
  organizations?: Organization[];
}

export type RolesType = Record<string, string>;

// TODO: move outside
interface Pagination {
  pageNumber: number;
  amountOfRecordsInThePage: number;
  amountOfRecordsAtAll: number;
  amountOfPages: number;
}

export interface UsersWithPagination {
  users: User[];
  pagination: Pagination;
}

export interface WithPagination {
  ["Pagination"]: Pagination;
}

export interface PaginatedUserList extends WithPagination {
  ListOfTheUsers: User[];
}

// request params
export interface UsersListParams {
  // from swagger
  page: number;
  size: number;
  prefix?: string;
}

export interface RenameUser {
  id: UserId;
  userName: string;
}

export interface EditRoles {
  id: UserId;
  roles: string;
}

export type UserPreview = Pick<User, "userId" | "userName">;

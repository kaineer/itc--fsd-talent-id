import { createApi } from "@reduxjs/toolkit/query/react";
import { castTo } from "@/shared/lib/uuid";
import type {
  EditRoles,
  OrganizationId,
  PaginatedUserList,
  RenameUser,
  RolesType,
  User,
  UserId,
  UserPreview,
  UsersListParams,
  UsersWithPagination,
} from "../model/user.types";
import type { BackendRoutes } from "@shared/lib/routing/types";
import { advancedBaseQuery } from "@/shared/api/backend";
import { extractData, makePath, type ResponseModel } from "@/shared/lib/query";

interface UserOrganization {
  userId: UserId;
  organizationId: OrganizationId;
}

const backendRoutes: BackendRoutes = {
  allUsers: "/user/all",
  userList: "/user/all?page=:pageNumber&size=:pageSize",
  userListFiltered: "/user/all?page=:pageNumber&size=:pageSize&prefix=:prefix",
  mentorsList: "/user/mentors",
  authorsList: "/user/authors",
  roles: "/user/roles",
  userById: "/user/:userId",
  userNameById: "/user/username/:userId", // требуется для отображения имени
  userRename: "/user/username/:userId",
  user: "/user",
  userRoles: "/user/role/:userId",
  userOrganization: "/user/organization/:userId",
};

export const userApi = createApi({
  reducerPath: "users/api",
  baseQuery: advancedBaseQuery("auth"),
  tagTypes: ["Users", "User", "mentors", "authors"],
  endpoints: (build) => ({
    GetUsersList: build.query<UsersWithPagination, UsersListParams>({
      query: ({
        page: pageNumber,
        size: pageSize,
        prefix,
      }: UsersListParams) => {
        if (typeof prefix === "string") {
          return makePath(backendRoutes.userListFiltered, {
            pageNumber,
            pageSize,
            prefix,
          });
        } else {
          return makePath(backendRoutes.userList, {
            pageNumber,
            pageSize,
          });
        }
      },
      transformResponse: (response: ResponseModel<PaginatedUserList>) => {
        const data: PaginatedUserList = response.data;

        return {
          users: data.ListOfTheUsers,
          pagination: data.Pagination,
        };
      },
      providesTags: ["Users"],
    }),
    GetUserRolesList: build.query<string[], void>({
      query: () => backendRoutes.roles,
      transformResponse: extractData,
    }),
    GetUser: build.query<User, UserId>({
      query: (userId) => makePath(backendRoutes.userById, { userId }),
      transformResponse: extractData,
      providesTags: ["User"],
    }),
    GetUserName: build.query<{ userName: string }, UserId>({
      query: (userId) => makePath(backendRoutes.userNameById, { userId }),
      transformResponse: extractData,
    }),
    GetCurrentUser: build.query<User, void>({
      query: () => backendRoutes.user,
      transformResponse: extractData,
      providesTags: ["User", "Users"],
    }),
    CreateUser: build.mutation<ResponseModel<User>, Omit<User, "userId">>({
      query: (payload) => ({
        url: backendRoutes.user,
        method: "POST",
        body: { ...payload },
      }),
      // transformResponse: extractData,
      invalidatesTags: ["Users", "mentors", "authors"],
    }),
    PutUserRename: build.mutation<User, RenameUser>({
      query: ({ id, userName }) => ({
        url: makePath(backendRoutes.userRename, { userId: id }),
        method: "PUT",
        body: { userName },
      }),
      invalidatesTags: ["Users", "User"],
    }),
    PutEditUserRoles: build.mutation<RolesType, EditRoles>({
      query: ({ id, roles }) => ({
        url: makePath(backendRoutes.userRoles, { userId: id }),
        method: "PUT",
        body: { role: roles },
      }),
      transformResponse: extractData,
      invalidatesTags: ["Users", "mentors", "authors"],
    }),
    DeleteUser: build.mutation<void, UserId>({
      query: (id) => ({
        url: makePath(backendRoutes.userById, { userId: id }),
        method: "DELETE",
      }),
      invalidatesTags: ["Users"],
    }),
    DeleteUserRoles: build.mutation<RolesType, EditRoles>({
      query: ({ id, roles }) => ({
        url: makePath(backendRoutes.userRoles, { userId: id }),
        method: "DELETE",
        body: { role: roles },
      }),
      transformResponse: extractData,
      invalidatesTags: ["Users"],
    }),
    GetMentorsList: build.query<User[], void>({
      query: () => ({
        url: backendRoutes.mentorsList,
      }),
      transformResponse: extractData,
      providesTags: ["mentors"],
    }),
    GetAuthorsList: build.query<UserPreview[], void>({
      query: () => ({
        url: backendRoutes.authorsList,
      }),
      transformResponse: extractData,
      providesTags: ["authors"],
    }),
    PutAddUserOrganization: build.mutation<void, UserOrganization>({
      query: ({ userId, organizationId }) => ({
        url: makePath(backendRoutes.userOrganization, { userId }),
        body: { organizationId },
        method: "PUT",
      }),
      invalidatesTags: ["User"],
    }),
    DeleteUserOrganization: build.mutation<void, UserOrganization>({
      query: ({ userId, organizationId }) => ({
        url: makePath(backendRoutes.userOrganization, { userId }),
        body: { organizationId },
        method: "DELETE",
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const castToUserId = castTo<UserId>(String);

export const {
  useGetUsersListQuery,
  useLazyGetUsersListQuery,
  usePutUserRenameMutation,
  useGetUserQuery,
  useGetUserNameQuery,
  useGetCurrentUserQuery,
  useCreateUserMutation,
  useGetUserRolesListQuery,
  usePutEditUserRolesMutation,
  useDeleteUserRolesMutation,
  useDeleteUserMutation,
  useGetMentorsListQuery,
  useGetAuthorsListQuery,
  usePutAddUserOrganizationMutation,
  useDeleteUserOrganizationMutation,
} = userApi;

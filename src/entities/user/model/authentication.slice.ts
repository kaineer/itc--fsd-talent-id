import { createSlice } from "@reduxjs/toolkit/react";
import type { Organization } from "./user.types";

interface AuthenticationData {
  username: string | null;
  roles: string[];
  organizations: Organization[];
}

const initialState: AuthenticationData = {
  username: null,
  roles: [],
  organizations: [],
};

const name = "authentication";

export const authenticationSlice = createSlice({
  name,
  initialState,
  reducers: {
    updateCredentials: (state, action) => {
      const { username, roles } = action.payload;
      state.username = username;
      state.roles = roles;
    },
    updateOrganizations: (state, action) => {
      state.organizations = action.payload;
    },
    logout: (state) => {
      state.username = "";
      state.roles = [];
      state.organizations = [];
    },
  },
  selectors: {
    getUsername: (state) => state.username,
    getRoles: (state) => state.roles,
    getOrganizations: (state) => state.organizations,
  },
});

// app/routing/AuthenticatedRouter.tsx
import { UsersPage } from "@/pages/users/UsersPage";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";

export const AuthenticatedRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/users" element={<UsersPage />} />
        <Route path="/" element={<Navigate to="/users" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

import { LoginPage } from "@/pages/login/LoginPage";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";

export const AnonymousRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

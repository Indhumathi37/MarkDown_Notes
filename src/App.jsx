import { HashRouter, Navigate, Route, Routes, Outlet } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import { NotesAppProvider, useNotesApp } from "./context/NotesAppContext";
import Home from "./pages/Home";
import EditorPage from "./pages/EditorPage";
import InsightsPage from "./pages/InsightsPage";
import LibraryPage from "./pages/LibraryPage";
import PreviewPage from "./pages/PreviewPage";
import DatabasePage from "./pages/DatabasePage";
import TemplatesPage from "./pages/TemplatesPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SettingsPage from "./pages/SettingsPage";

function RequireAuth() {
  const { isAuthenticated } = useNotesApp();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { isAuthenticated } = useNotesApp();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/database" element={<DatabasePage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/preview" element={<PreviewPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} />
    </Routes>
  );
}

function App() {
  return (
    <HashRouter>
      <NotesAppProvider>
        <AppRoutes />
      </NotesAppProvider>
    </HashRouter>
  );
}

export default App;

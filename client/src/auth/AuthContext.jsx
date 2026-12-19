import { useCallback, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import api from "../api/client";
import AuthContext from "./context";
import { createSessionState } from "./session-state";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [session] = useState(() =>
    createSessionState((nextUser, nextStatus) => {
      flushSync(() => {
        setUser(nextUser);
        setStatus(nextStatus);
      });
    }),
  );

  const refreshUser = useCallback(async () => {
    const requestRevision = session.startRefresh();
    try {
      const response = await api.get("/auth/me");
      return session.resolveRequest(requestRevision, response.data.user);
    } catch {
      return session.rejectRequest(requestRevision);
    }
  }, [session]);

  useEffect(() => {
    void Promise.resolve().then(refreshUser);
  }, [refreshUser]);

  const login = useCallback(
    async (credentials) => {
      const requestRevision = session.beginRequest();
      const response = await api.post("/auth/login", credentials);
      return session.resolveRequest(requestRevision, response.data.user);
    },
    [session],
  );

  const register = useCallback(
    async (details) => {
      const requestRevision = session.beginRequest();
      const response = await api.post("/auth/register", details);
      return session.resolveRequest(requestRevision, response.data.user);
    },
    [session],
  );

  const googleSignIn = useCallback(
    async (idToken, role) => {
      const requestRevision = session.beginRequest();
      const response = await api.post("/auth/google", { idToken, role });
      return session.resolveRequest(requestRevision, response.data.user);
    },
    [session],
  );

  const completeOnboarding = useCallback(
    async (details) => {
      const response = await api.post("/auth/onboarding", details);
      return session.update(response.data.user);
    },
    [session],
  );

  const uploadProfilePhoto = useCallback(async (file) => {
    const data = new FormData();
    data.append("photo", file);
    const response = await api.post("/auth/profile-photo", data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data.profilePhotoUrl;
  }, []);

  const logout = useCallback(async () => {
    session.clear();
    await api.post("/auth/logout");
  }, [session]);

  const value = useMemo(
    () => ({
      user,
      status,
      login,
      register,
      googleSignIn,
      completeOnboarding,
      uploadProfilePhoto,
      logout,
      refreshUser,
    }),
    [
      user,
      status,
      login,
      register,
      googleSignIn,
      completeOnboarding,
      uploadProfilePhoto,
      logout,
      refreshUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

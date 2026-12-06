import { createContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  user?: string;
  id?: string;
  userId?: string;
}

interface AuthContextType {
  userToken: string | null;
  setUserToken: (token: string | null) => void;
  userId: string;
}

export const AuthContext = createContext<AuthContextType>({
  userToken: null,
  setUserToken: () => {},
  userId: "",
});

export function AuthContextProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState("");
  const [userToken, setUserToken] = useState<string | null>(function () {
    return localStorage.getItem("userToken");
  });

  useEffect(() => {
    if (!userToken) {
      setUserId("");
      return;
    }

    try {
      const decodedToken = jwtDecode<DecodedToken>(userToken);
      setUserId(decodedToken.user || decodedToken.id || decodedToken.userId || "");
    } catch {
      setUserId("");
    }
  }, [userToken]);

  return (
    <AuthContext.Provider value={{ userToken, setUserToken, userId }}>
      {children}
    </AuthContext.Provider>
  );
}
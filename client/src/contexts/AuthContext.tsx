import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  language: "ru" | "en" | "tg";
  avatar_url?: string | null;
  created_at?: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: AuthUser;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  register: (
    name: string,
    email: string,
    password: string,
    language: string
  ) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = `${import.meta.env.VITE_API_URL}/api/auth`;
const TOKEN_KEY = "atlas_token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  async function request(
    endpoint: string,
    body?: Record<string, string>
  ): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });

    const data = (await response.json()) as AuthResponse;

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Произошла ошибка");
    }

    return data;
  }

  function saveSession(data: AuthResponse) {
    if (!data.token || !data.user) {
      throw new Error("Сервер не вернул данные авторизации");
    }

    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
  }

  async function register(
    name: string,
    email: string,
    password: string,
    language: string
  ) {
    const data = await request("/register", {
      name,
      email,
      password,
      language,
    });

    saveSession(data);
  }

  async function login(email: string, password: string) {
    const data = await request("/login", { email, password });
    saveSession(data);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem(TOKEN_KEY);

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          localStorage.removeItem(TOKEN_KEY);
          return;
        }

        const data = await response.json();
        setUser(data.user);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth должен использоваться внутри AuthProvider");
  }

  return context;
}
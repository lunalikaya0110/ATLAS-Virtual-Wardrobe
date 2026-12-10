
import { useState, type FormEvent } from "react";
import { useAuth } from "../contexts/AuthContext";

type Language = "ru" | "tj" | "en";

const translations = {
  ru: {
    login: "Войти в ATLAS",
    register: "Создать аккаунт",
    subtitle: "Ваш гардероб. Ваш стиль. Ваше пространство.",
    name: "Ваше имя",
    email: "Электронная почта",
    password: "Пароль",
    enter: "Войти",
    create: "Зарегистрироваться",
    noAccount: "Нет аккаунта?",
    haveAccount: "Уже есть аккаунт?",
    toRegister: "Зарегистрироваться",
    toLogin: "Войти",
    loading: "Подождите...",
    error: "Не удалось выполнить запрос",
    minPassword: "Пароль должен содержать минимум 8 символов",
  },
  tj: {
    login: "Ворид шудан ба ATLAS",
    register: "Сохтани ҳисоб",
    subtitle: "Ҷевони шумо. Услуби шумо. Фазои шумо.",
    name: "Номи шумо",
    email: "Почтаи электронӣ",
    password: "Рамз",
    enter: "Ворид шудан",
    create: "Сабти ном",
    noAccount: "Ҳисоб надоред?",
    haveAccount: "Аллакай ҳисоб доред?",
    toRegister: "Сабти ном",
    toLogin: "Ворид шудан",
    loading: "Лутфан интизор шавед...",
    error: "Дархост иҷро нашуд",
    minPassword: "Рамз бояд на камтар аз 8 аломат дошта бошад",
  },
  en: {
    login: "Sign in to ATLAS",
    register: "Create an account",
    subtitle: "Your wardrobe. Your style. Your space.",
    name: "Your name",
    email: "Email address",
    password: "Password",
    enter: "Sign in",
    create: "Create account",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    toRegister: "Register",
    toLogin: "Sign in",
    loading: "Please wait...",
    error: "Request failed",
    minPassword: "Password must contain at least 8 characters",
  },
};

export default function AuthScreen() {
  const { login, register } = useAuth();

  const [language, setLanguage] = useState<Language>("ru");
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const t = translations[language];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (isRegister && password.length < 8) {
      setError(t.minPassword);
      return;
    }

    setSubmitting(true);

    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password, language);
      } else {
        await login(email.trim(), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-screen">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="brand-icon">✳</div>

        <p className="eyebrow">ATLAS · VIRTUAL WARDROBE</p>

        <h1>{isRegister ? t.register : t.login}</h1>

        <p className="muted">{t.subtitle}</p>

        <label>
          Язык / Language
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            disabled={submitting}
          >
            <option value="ru">Русский</option>
            <option value="tj">Тоҷикӣ</option>
            <option value="en">English</option>
          </select>
        </label>

        {isRegister && (
          <label>
            {t.name}
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              maxLength={100}
              required
              disabled={submitting}
            />
          </label>
        )}

        <label>
          {t.email}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            disabled={submitting}
          />
        </label>

        <label>
          {t.password}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={isRegister ? 8 : undefined}
            required
            disabled={submitting}
          />
        </label>

        {error && (
          <p role="alert" style={{ color: "#a52b43", fontSize: 12 }}>
            {error}
          </p>
        )}

        <button
          className="primary wide"
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? t.loading
            : isRegister
              ? t.create
              : t.enter}
        </button>

        <p className="muted" style={{ textAlign: "center", fontSize: 12 }}>
          {isRegister ? t.haveAccount : t.noAccount}
          {" "}
          <button
            type="button"
            className="text-button"
            disabled={submitting}
            onClick={() => {
              setIsRegister((value) => !value);
              setError("");
            }}
          >
            {isRegister ? t.toLogin : t.toRegister}
          </button>
        </p>
      </form>
    </main>
  );
}

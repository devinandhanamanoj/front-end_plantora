import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // Restore session on mount
  useEffect(() => {
    const stored = localStorage.getItem('plantora_session');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('plantora_session');
      }
    }
  }, []);

  const register = async (name, email, password) => {
    if (!name || !email || !password) {
      throw new Error('All fields are required.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    await new Promise((res) => setTimeout(res, 500));

    const existing = localStorage.getItem('plantora_user');
    if (existing) {
      const parsed = JSON.parse(existing);
      if (parsed.email === email) {
        throw new Error('An account with this email already exists.');
      }
    }

    const newUser = { name, email, password };
    localStorage.setItem('plantora_user', JSON.stringify(newUser));
    return { name, email };
  };

  const login = async (email, password) => {
    if (!email || !password) {
      throw new Error('Email and password are required.');
    }

    await new Promise((res) => setTimeout(res, 500));

    const stored = localStorage.getItem('plantora_user');
    if (!stored) {
      throw new Error('No account found. Please register first.');
    }

    const parsed = JSON.parse(stored);
    if (parsed.email !== email || parsed.password !== password) {
      throw new Error('Invalid email or password.');
    }

    const loggedIn = { name: parsed.name, email: parsed.email };
    setUser(loggedIn);
    localStorage.setItem('plantora_session', JSON.stringify(loggedIn));
    return loggedIn;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('plantora_session');
  };

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ✅ THIS is the export Sidebar.jsx needs — keep it a NAMED export
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
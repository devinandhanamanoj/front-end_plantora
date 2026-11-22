import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('plantora_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem('plantora_users') || '[]');
    const found = users.find(u => u.email === email && u.password === password);
    
    if (!found) throw new Error('Invalid email or password');
    
    const userData = { email: found.email, name: found.name };
    localStorage.setItem('plantora_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const register = (name, email, password) => {
    const users = JSON.parse(localStorage.getItem('plantora_users') || '[]');
    
    if (users.find(u => u.email === email)) {
      throw new Error('Email already registered');
    }
    
    const newUser = { name, email, password };
    users.push(newUser);
    localStorage.setItem('plantora_users', JSON.stringify(users));
    
    // Auto-login after registration
    const userData = { email, name };
    localStorage.setItem('plantora_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('plantora_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
import React, { createContext, useContext, useState } from 'react';

type UserRole = 'admin' | 'guest';

interface User {
    role: UserRole;
    name?: string;
}

interface AuthContextType {
    user: User | null;
    login: (role: UserRole, password?: string) => boolean;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = (role: UserRole, password?: string) => {
        if (role === 'admin') {
            // Simple hardcoded password for demonstration
            if (password === 'admin123') {
                const newUser = { role, name: 'Administrator' };
                setUser(newUser);
                localStorage.setItem('user', JSON.stringify(newUser));
                return true;
            }
            return false;
        } else {
            const newUser = { role, name: 'Guest User' };
            setUser(newUser);
            localStorage.setItem('user', JSON.stringify(newUser));
            return true;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

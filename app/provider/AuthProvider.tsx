'use client'
import { AuthContextType, Role, User } from '@/app/types';
import { createContext, useActionState, useContext, useEffect, useState } from 'react';
import { apiClient } from '../lib/apiClient';

const AuthContext = createContext<AuthContextType | null>(null);

type LoginState = {success?: true; user?: User} | {error?: string}

const AuthProvider = ({children}: {children: React.ReactNode}) => {
    const [user, setUser] = useState<User | null>(null);
    const [loginState, loginAction, isLoginPending] = useActionState(async (prevState: LoginState, formData: FormData): Promise<LoginState> => {
        const email = formData.get("email");
        const password = formData.get("password");

        if (typeof email !== "string" || typeof password !== "string") {
            return { error: "Email and password are required." };
        }

        try {
            const res = await apiClient.login(email, password) as unknown as {user: User};
            if(res) {
                setUser(res?.user || null);
                return {success: true, user: res?.user};
            }
            return { error: "Login failed." };
        }
        catch (error) {
            console.log("Error", error)
            return {error: error instanceof Error ? error.message : "An error occurred while Logging in"};
        }
    }, {
        error: undefined,
        success: undefined,
        user: undefined
    } as LoginState);
    
    const logout = async() => {
        try {
            await apiClient.logout();
            setUser(null);
            window.location.href = "/";
        }
        catch (error) {
            console.log("Error", error)
        }
    }

    const hasPermission = (requiredRole: Role | Role[]): boolean => {
        if (!user) return false;
        
        const roleHierarchy = {
            [Role.ADMIN]: 3,
            [Role.MANAGER]: 2,
            [Role.USER]: 1,
            [Role.GUEST]: 0
        };

        const userScore = roleHierarchy[user.role] ?? 0;

        if (Array.isArray(requiredRole)) {
            return requiredRole.some(r => userScore >= (roleHierarchy[r] ?? 0));
        } else {
            return userScore >= (roleHierarchy[requiredRole] ?? 0);
        }
    }
 
    //Load user on mount
    useEffect(() => {
        const loadUser = async () => {
            try {
                const res = await apiClient.getCurrentUser();
                if (res && 'user' in res) {
                    setUser((res as { user: User }).user);
                } else if (res) {
                    setUser(res as User);
                }
            } catch (error) {
                console.log("Error loading user", error)
            }
        }
        loadUser();
    }, [])

    return (
        <AuthContext.Provider 
            value={{
                user,
                isAuthenticated: !!user,
                login: async (formData) => {
                    await loginAction(formData);
                },
                logout,
                hasPermission,
                isPending: isLoginPending,
                error: loginState && 'error' in loginState ? loginState.error || null : null
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = ():AuthContextType => {
    const context = useContext(AuthContext);
    if(!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}

export default AuthProvider;
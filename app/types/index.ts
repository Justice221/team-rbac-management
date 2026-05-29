export enum Role {
    ADMIN = "ADMIN",
    MANAGER = "MANAGER",
    USER = "USER",
    GUEST = "GUEST"
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: Role;
    teamId: string;
    team?: Team;
    createdAt: Date;
    updatedAt: Date;
}

export interface Team {
    id: string;
    name: string;
    description?: string | null;
    code: string;
    members: User[];
    createdAt: Date;
    updatedAt: Date;
}

export interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (formData: FormData) => Promise<void>;
    logout: () => void;
    hasPermission: (requiredRole: Role | Role[]) => boolean;
    isPending: boolean;
    error: string | null;
}

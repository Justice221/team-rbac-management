const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

class APIClient{
    private baseUrl: string;

    constructor(){
        this.baseUrl = API_BASE_URL;
    }

    //Auth Methods
    async register(userData: unknown) {
        return this.request("/api/auth/register", {
            method: "POST",
            body: JSON.stringify(userData)
        })
    }

    async login(
        email:string, password: string) {
        return this.request("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({email, password})
        })
    }

    async logout() {
        return this.request("/api/auth/logout", {
            method: "POST",
        })
    }

    async getCurrentUser() {
        return this.request("/api/auth/me")
    }
    //User Methods
    async getUsers() {
        return this.request("/api/user")
    }

    //Team Methods
    async getTeams() {
        return this.request("/api/team")
    }
    
    //Admin Methods
    async updateUserRole(userId: string, role: string) {
        return this.request(`/api/user/${userId}/role`, {
            method: "PATCH",
            body: JSON.stringify({ role })
        })
    }

    async assignUserToTeam(userId: string, teamId: string | null) {
        return this.request(`/api/user/${userId}/team`, {
            method: "PATCH",
            body: JSON.stringify({ teamId })
        })
    }

    async request(endpoint: string, options: RequestInit = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const config: RequestInit = {
            headers: 
            {
                "Content-Type": "application/json",
                ...options.headers,
            },
            credentials: "include",
            ...options
        };
        const response = await fetch(url, config);

        if(response.status === 401){
            return null;
        }
        if(!response.ok) {
            const error = await response.json().catch(() => ({error: "Network Error"}));
            throw new Error(error.error || error.message || "Request Failed Error");
        }
        const text = await response.text();
        return text ? JSON.parse(text) : null;
    }
}

export const apiClient = new APIClient();
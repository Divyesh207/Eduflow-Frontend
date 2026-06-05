export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';

export interface User {
    id: number;
    full_name: string;
    email: string;
    role: UserRole;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
    role: UserRole;
    user_id: number;
    full_name: string;
}

export interface GenericResponse {
    message: string;
    success: boolean;
}

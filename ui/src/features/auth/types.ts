/**
 * Auth feature type definitions
 */

export interface LoginFormData {
    username: string;
    password: string;
}

export interface LoginFormErrors {
    username?: string;
    password?: string;
}

export interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    user: UserDto | null;
}

export interface UserDto {
    id: string;
    username: string;
    email: string;
    authorities: string[];
}

export interface LoginRequestDto {
    username: string;
    password: string;
}

export interface LoginResponseDto {
    user: UserDto;
}

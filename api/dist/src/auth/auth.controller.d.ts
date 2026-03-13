import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
export declare class AuthController {
    private readonly authService;
    private readonly usersService;
    constructor(authService: AuthService, usersService: UsersService);
    login(body: any): Promise<{
        success: boolean;
        message: string;
        data: {
            token: string;
            user: {
                id: any;
                email: any;
                role: any;
                firstName: any;
                lastName: any;
            };
        };
    }>;
    forgotPassword(body: any): Promise<{
        success: boolean;
        message: string;
        data: {
            otpRef: string;
            expiresIn: number;
        };
    }>;
    verifyOtp(body: any): Promise<{
        success: boolean;
        data: {
            token: string;
            user: {
                id: string;
                email: any;
                role: string;
                firstName: string | null | undefined;
                lastName: string | null | undefined;
            };
        };
    }>;
    resetPassword(body: any): Promise<{
        success: boolean;
        message: string;
    }>;
    me(req: any): Promise<{
        success: boolean;
        data: {
            id: string;
            email: string;
            role: string | null;
            name: string;
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
        };
    }>;
    register(body: any): Promise<{
        success: boolean;
        message: string;
        data: {
            token: string;
            user: {
                id: string;
                email: string;
                role: string | null;
                name: any;
                phone: any;
            };
        };
    }>;
}

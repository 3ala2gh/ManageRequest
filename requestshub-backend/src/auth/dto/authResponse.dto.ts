export class AuthResponseDto {
    accessToken!: string;
    refreshToken!: string;
    role!: string;
    permissions!: string[];
    isFirstLogin!: boolean | undefined;

    constructor(authResponseDto: AuthResponseDto) {
        this.accessToken = authResponseDto.accessToken;
        this.refreshToken = authResponseDto.refreshToken;
        this.isFirstLogin = authResponseDto.isFirstLogin;
        this.role = authResponseDto.role;
        this.permissions = authResponseDto.permissions;
    }
}

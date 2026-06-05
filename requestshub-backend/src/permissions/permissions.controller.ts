import { Controller, Get } from '@nestjs/common';
import { HasPermission } from './permissions.decorator';
import { PERMISSIONS } from './permission.constants';
import { PermissionsService } from './permissions.service';

@Controller('permissions')
export class PermissionsController {
    constructor(private readonly permissionsService: PermissionsService) {}

    @HasPermission(PERMISSIONS.VIEW_ROLES_MANAGEMENT)
    @Get('all')
    async getAllPermissions() {
        return this.permissionsService.getAllPermissions();
    }
}

import { Controller, Get, Request } from '@nestjs/common';
import { AppService } from './app.service';
import { HasPermission } from './permissions/permissions.decorator';
import { PERMISSIONS } from './permissions/permission.constants';

@Controller()
export class AppController {
    constructor(private readonly appService: AppService) {}

    @HasPermission(
        PERMISSIONS.VIEW_CLIENT_DASHBOARD,
        PERMISSIONS.VIEW_REQUEST_DASHBOARD,
    )
    @Get('/test')
    getHello(@Request() request): string {
        return this.appService.getHello();
    }
}

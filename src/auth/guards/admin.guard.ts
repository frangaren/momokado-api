import { Account } from '@momokado/auth/models/account.model';
import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';

/**
 * A guard that checks if the user is an admin.
 */
@Injectable()
export class AdminGuard implements CanActivate {
    private logger = new Logger(AdminGuard.name);

    public canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        const httpArgumentsHost = context.switchToHttp();
        const request: Request = httpArgumentsHost.getRequest();
        const account = request.user as Account;

        if (!account.isAdmin) {
            this.logger.warn(
                `User with id ${account.id} and email "${account.email} tried to access admin endpoint."`,
                {
                    account,
                    request,
                },
            );
        }
        return account.isAdmin;
    }
}

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * A guard that authenticates an user using the refresh token.
 */
@Injectable()
export class RefreshGuard extends AuthGuard('refresh-token') {}

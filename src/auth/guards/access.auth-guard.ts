import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * A guard that authenticates an user using the access token.
 */
@Injectable()
export class AccessGuard extends AuthGuard('access-token') {}

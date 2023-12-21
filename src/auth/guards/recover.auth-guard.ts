import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * A guard that authenticates an user using the recover token.
 */
@Injectable()
export class RecoverGuard extends AuthGuard('recover-token') {}

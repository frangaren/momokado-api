import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * A guard that authenticates an user using email and password.
 */
@Injectable()
export class CredentialsGuard extends AuthGuard('credentials') {}

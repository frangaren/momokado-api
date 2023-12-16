import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * A guard that authenticates an user using the verification token.
 */
@Injectable()
export class VerificationAuthGuard extends AuthGuard('verification-token') {}

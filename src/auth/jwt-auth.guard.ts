import {
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from 'src/decorator/customize';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }
  canActivate(context: ExecutionContext) {
    // Add your custom authentication logic here
    // for example, call super.logIn(request) to establish a session.
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    return super.canActivate(context);
  }

  handleRequest(err, user, info, context: ExecutionContext) {
    // You can throw an exception based on either "info" or "err" arguments
    const request = context.switchToHttp().getRequest();

    if (err || !user) {
      throw err || new UnauthorizedException('token is invalid');
    }
    const targetMethod = request.method;
    const targetEndpoint = request.route?.path as string;

    const permissions = user?.permissions || [];

    let isExisted = permissions.find(
      (p) => p.apiPath === targetEndpoint && p.method === targetMethod,
    );

    if (targetEndpoint.startsWith('/api/v1/auth')) {
      isExisted = true;
    }

    if (!isExisted) {
      throw new ForbiddenException(
        `You are not authorized to access this resource ${targetEndpoint} ${targetMethod}`,
      );
    }
    return user;
  }
}

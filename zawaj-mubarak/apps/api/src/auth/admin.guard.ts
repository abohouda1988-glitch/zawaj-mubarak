import {CanActivate,ExecutionContext,ForbiddenException,Injectable} from '@nestjs/common';
@Injectable()
export class AdminGuard implements CanActivate{
 canActivate(context:ExecutionContext){const req=context.switchToHttp().getRequest();if(req.user?.role!=='admin')throw new ForbiddenException('هذه الوظيفة متاحة للإدارة فقط');return true;}
}

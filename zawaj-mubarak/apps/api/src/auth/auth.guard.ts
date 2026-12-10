import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';
@Injectable()
export class AuthGuard implements CanActivate {
 canActivate(context:ExecutionContext):boolean {
  const request=context.switchToHttp().getRequest();
  const header=String(request.headers.authorization||'');
  if(!header.startsWith('Bearer ')) throw new UnauthorizedException('سجل الدخول أولاً');
  const token=header.slice(7).split('.');
  if(token.length!==3) throw new UnauthorizedException('جلسة غير صالحة');
  const secret=process.env.JWT_SECRET; if(!secret) throw new UnauthorizedException('إعداد الجلسات غير مكتمل');
  const data=token[0]+'.'+token[1]; const signature=createHmac('sha256',secret).update(data).digest();
  let supplied:Buffer; try{supplied=Buffer.from(token[2],'base64url')}catch{throw new UnauthorizedException('جلسة غير صالحة')}
  if(signature.length!==supplied.length||!timingSafeEqual(signature,supplied)) throw new UnauthorizedException('جلسة غير صالحة');
  let payload:any; try{payload=JSON.parse(Buffer.from(token[1],'base64url').toString())}catch{throw new UnauthorizedException('جلسة غير صالحة')}
  if(!payload.sub||!payload.exp||payload.exp<=Math.floor(Date.now()/1000)) throw new UnauthorizedException('انتهت الجلسة، سجل الدخول مرة أخرى');
  request.user={id:payload.sub,phone:payload.phone,role:payload.role};
  return true;
 }
}

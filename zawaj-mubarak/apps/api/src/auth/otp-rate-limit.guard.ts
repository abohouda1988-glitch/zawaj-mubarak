import {CanActivate,ExecutionContext,Injectable,HttpException,HttpStatus} from '@nestjs/common';
@Injectable()
export class OtpRateLimitGuard implements CanActivate{
 private buckets=new Map<string,{count:number;resetAt:number}>();
 canActivate(context:ExecutionContext){
  const req=context.switchToHttp().getRequest();const now=Date.now();const phone=String(req.body?.phone||'').replaceAll(' ','').replaceAll('-','').replaceAll('(','').replaceAll(')','');const key=String(req.ip||'unknown')+':'+phone;let bucket=this.buckets.get(key);
  if(!bucket||bucket.resetAt<=now){bucket={count:0,resetAt:now+15*60_000};this.buckets.set(key,bucket);}
  bucket.count+=1;if(bucket.count>3)throw new HttpException('تجاوزت عدد طلبات رمز التحقق المسموح خلال 15 دقيقة',HttpStatus.TOO_MANY_REQUESTS);
  if(this.buckets.size>10000){for(const [k,v] of this.buckets)if(v.resetAt<=now)this.buckets.delete(k);}
  return true;
 }
}

import {CanActivate,ExecutionContext,Injectable,HttpException,HttpStatus} from '@nestjs/common';
@Injectable()
export class RateLimitGuard implements CanActivate{
 private buckets=new Map<string,{count:number;resetAt:number}>();
 canActivate(context:ExecutionContext){
  const req=context.switchToHttp().getRequest();const now=Date.now();const key=String(req.ip||req.socket?.remoteAddress||'unknown');let bucket=this.buckets.get(key);
  if(!bucket||bucket.resetAt<=now){bucket={count:0,resetAt:now+60_000};this.buckets.set(key,bucket);}
  bucket.count+=1;
  if(this.buckets.size>10000){for(const [k,v] of this.buckets)if(v.resetAt<=now)this.buckets.delete(k);}
  if(bucket.count>120)throw new new HttpException('عدد الطلبات كبير؛ حاول بعد دقيقة',HttpStatus.TOO_MANY_REQUESTS);
  return true;
 }
}

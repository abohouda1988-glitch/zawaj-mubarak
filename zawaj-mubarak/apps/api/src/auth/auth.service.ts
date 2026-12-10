import { BadRequestException, Injectable, TooManyRequestsException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { User, UserDocument } from './user.schema';
import { OtpChallenge, OtpChallengeDocument } from './otp.schema';
@Injectable()
export class AuthService {
 constructor(@InjectModel(User.name) private users: Model<UserDocument>, @InjectModel(OtpChallenge.name) private challenges: Model<OtpChallengeDocument>) {}
 private digest(value: string) { const secret=process.env.OTP_SECRET || process.env.JWT_SECRET; if(!secret) throw new Error('OTP_SECRET/JWT_SECRET is required'); return createHmac('sha256',secret).update(value).digest('hex'); }
 private async sendOtp(phone: string, code: string) {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID }=process.env;
  if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_VERIFY_SERVICE_SID) {
   const auth=Buffer.from(TWILIO_ACCOUNT_SID+':'+TWILIO_AUTH_TOKEN).toString('base64');
   const body=new URLSearchParams({To:phone,Channel:'sms'});
   const response=await fetch(`https://verify.twilio.com/v2/Services/${TWILIO_VERIFY_SERVICE_SID}/Verifications`,{method:'POST',headers:{Authorization:'Basic '+auth,'Content-Type':'application/x-www-form-urlencoded'},body});
   if(!response.ok) throw new BadRequestException('تعذر إرسال رمز التحقق من مزود الرسائل');
   return { delivery:'sms' as const };
  }
  if (process.env.NODE_ENV === 'production') throw new Error('SMS provider credentials are required in production');
  return { delivery:'development' as const, developmentCode:code };
 }
 async requestOtp(phoneInput: string) {
  const phone=String(phoneInput || '').replace(/[\s()-]/g,'');
  if(!/^\+[1-9]\d{8,14}$/.test(phone)) throw new BadRequestException('اكتب رقم الهاتف بالصيغة الدولية، مثال +2010xxxxxxxx');
  const recent=await this.challenges.findOne({phone,createdAt:{$gt:new Date(Date.now()-60_000)}}).lean();
  if(recent) throw new TooManyRequestsException('انتظر دقيقة قبل طلب رمز جديد');
  const code=String(randomInt(100000,1000000));
  const challenge=await this.challenges.create({phone,codeHash:this.digest(phone+':'+code),expiresAt:new Date(Date.now()+5*60_000),attempts:0,consumed:false});
  try { const delivery=await this.sendOtp(phone,code); return {message:'تم إرسال رمز التحقق',...delivery}; }
  catch(error) { await this.challenges.deleteOne({_id:challenge._id}); throw error; }
 }
 private sign(payload: Record<string,unknown>) {
  const secret=process.env.JWT_SECRET; if(!secret || secret.length<32) throw new Error('JWT_SECRET must contain at least 32 characters');
  const encode=(value:unknown)=>Buffer.from(JSON.stringify(value)).toString('base64url');
  const head=encode({alg:'HS256',typ:'JWT'}); const body=encode(payload); const data=head+'.'+body;
  return data+'.'+createHmac('sha256',secret).update(data).digest('base64url');
 }
 async verifyOtp(phoneInput:string, codeInput:string, ageInput:number) {
  const phone=String(phoneInput||'').replace(/[\s()-]/g,''); const code=String(codeInput||'');
  const age=Number(ageInput);
  if(!Number.isInteger(age)||age<18||age>100) throw new BadRequestException('التسجيل متاح للبالغين من 18 سنة فقط');
  const challenge=await this.challenges.findOne({phone,consumed:false,expiresAt:{$gt:new Date()}}).sort({createdAt:-1});
  if(!challenge) throw new UnauthorizedException('رمز التحقق منتهي أو غير موجود');
  if(challenge.attempts>=5) { await challenge.deleteOne(); throw new TooManyRequestsException('تجاوزت عدد المحاولات المسموح'); }
  challenge.attempts+=1; await challenge.save();
  const expected=this.digest(phone+':'+code); const a=Buffer.from(expected); const b=Buffer.from(challenge.codeHash);
  if(a.length!==b.length || !timingSafeEqual(a,b)) throw new UnauthorizedException('رمز التحقق غير صحيح');
  challenge.consumed=true; await challenge.save();
  const user=await this.users.findOneAndUpdate({phone},{$set:{age,phoneVerified:true,active:true},$setOnInsert:{phone,role:'user'}},{new:true,upsert:true});
  const token=this.sign({sub:user.id,phone:user.phone,role:user.role,exp:Math.floor(Date.now()/1000)+60*60*24});
  return {accessToken:token,tokenType:'Bearer',expiresIn:86400,user:{id:user.id,phone:user.phone,age:user.age,role:user.role}};
 }
}

import { BadRequestException, Injectable, HttpException, UnauthorizedException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { User, UserDocument } from './user.schema';
import { OtpChallenge, OtpChallengeDocument } from './otp.schema';
@Injectable()
export class AuthService {
 constructor(@InjectModel(User.name) private users: Model<UserDocument>, @InjectModel(OtpChallenge.name) private challenges: Model<OtpChallengeDocument>) {}
 private digest(value:string) { const secret=process.env.OTP_SECRET||process.env.JWT_SECRET; if(!secret) throw new Error('OTP_SECRET/JWT_SECRET is required'); return createHmac('sha256',secret).update(value).digest('hex'); }
 private async sendOtp(phone:string,code:string) {
  const {TWILIO_ACCOUNT_SID,TWILIO_AUTH_TOKEN,TWILIO_VERIFY_SERVICE_SID}=process.env;
  if(TWILIO_ACCOUNT_SID&&TWILIO_AUTH_TOKEN&&TWILIO_VERIFY_SERVICE_SID){
   const auth=Buffer.from(TWILIO_ACCOUNT_SID+':'+TWILIO_AUTH_TOKEN).toString('base64');
   const body=new URLSearchParams({To:phone,Channel:'sms'});
   const response=await fetch(`https://verify.twilio.com/v2/Services/${TWILIO_VERIFY_SERVICE_SID}/Verifications`,{method:'POST',headers:{Authorization:'Basic '+auth,'Content-Type':'application/x-www-form-urlencoded'},body});
   if(!response.ok)throw new BadRequestException('تعذر إرسال رمز التحقق من مزود الرسائل');
   return {provider:'twilio' as const,delivery:'sms' as const};
  }
  if(process.env.NODE_ENV==='production')throw new Error('SMS provider credentials are required in production');
  return {provider:'development' as const,delivery:'development' as const,developmentCode:code};
 }
 async requestOtp(phoneInput:string){
  const phone=String(phoneInput||'').replaceAll(' ','').replaceAll('-','').replaceAll('(','').replaceAll(')','');
  if(!/^\\+[1-9]\\d{8,14}$/.test(phone))throw new BadRequestException('اكتب رقم الهاتف بالصيغة الدولية، مثال +2010xxxxxxxx');
  const recent=await this.challenges.findOne({phone,createdAt:{$gt:new Date(Date.now()-60_000)}}).lean();
  if(recent)throw new HttpException('انتظر دقيقة قبل طلب رمز جديد',HttpStatus.TOO_MANY_REQUESTS);
  const code=String(randomInt(100000,1000000));
  const delivery=await this.sendOtp(phone,code);
  await this.challenges.create({phone,codeHash:delivery.provider==='twilio'?'twilio':this.digest(phone+':'+code),expiresAt:new Date(Date.now()+5*60_000),attempts:0,consumed:false});
  return {message:'تم إرسال رمز التحقق',...delivery};
 }
 private sign(payload:Record<string,unknown>){
  const secret=process.env.JWT_SECRET;if(!secret||secret.length<32)throw new Error('JWT_SECRET must contain at least 32 characters');
  const encode=(value:unknown)=>Buffer.from(JSON.stringify(value)).toString('base64url');
  const head=encode({alg:'HS256',typ:'JWT'});const body=encode(payload);const data=head+'.'+body;
  return data+'.'+createHmac('sha256',secret).update(data).digest('base64url');
 }
 private async verifyWithTwilio(phone:string,code:string){
  const {TWILIO_ACCOUNT_SID,TWILIO_AUTH_TOKEN,TWILIO_VERIFY_SERVICE_SID}=process.env;
  if(!TWILIO_ACCOUNT_SID||!TWILIO_AUTH_TOKEN||!TWILIO_VERIFY_SERVICE_SID)throw new UnauthorizedException('إعداد مزود التحقق غير مكتمل');
  const auth=Buffer.from(TWILIO_ACCOUNT_SID+':'+TWILIO_AUTH_TOKEN).toString('base64');
  const body=new URLSearchParams({To:phone,Code:code});
  const response=await fetch(`https://verify.twilio.com/v2/Services/${TWILIO_VERIFY_SERVICE_SID}/VerificationCheck`,{method:'POST',headers:{Authorization:'Basic '+auth,'Content-Type':'application/x-www-form-urlencoded'},body});
  if(!response.ok)return false;
  const data=await response.json() as {status?:string};return data.status==='approved';
 }
 async verifyOtp(phoneInput:string,codeInput:string,ageInput:number,accountTypeInput:string){
  const phone=String(phoneInput||'').replace(/[\\s()-]/g,'');const code=String(codeInput||'');
  if(!/^\\d{6}$/.test(code))throw new BadRequestException('رمز التحقق يجب أن يتكون من 6 أرقام');
  const age=Number(ageInput);if(!Number.isInteger(age)||age<18||age>100)throw new BadRequestException('التسجيل متاح للبالغين من 18 سنة فقط');
  if(!['groom','bride','guardian'].includes(accountTypeInput))throw new BadRequestException('نوع الحساب غير صحيح');
  const challenge=await this.challenges.findOne({phone,consumed:false,expiresAt:{$gt:new Date()}}).sort({createdAt:-1});
  if(!challenge)throw new UnauthorizedException('رمز التحقق منتهي أو غير موجود');
  if(challenge.attempts>=5){await challenge.deleteOne();throw new HttpException('تجاوزت عدد المحاولات المسموح',HttpStatus.TOO_MANY_REQUESTS);}
  challenge.attempts+=1;await challenge.save();
  let valid=false;
  if(challenge.codeHash==='twilio')valid=await this.verifyWithTwilio(phone,code);
  else {const expected=this.digest(phone+':'+code);const a=Buffer.from(expected);const b=Buffer.from(challenge.codeHash);valid=a.length===b.length&&timingSafeEqual(a,b);}
  if(!valid)throw new UnauthorizedException('رمز التحقق غير صحيح');
  challenge.consumed=true;await challenge.save();
  const user=await this.users.findOneAndUpdate({phone},{$set:{age,phoneVerified:true,active:true},$setOnInsert:{phone,role:process.env.ADMIN_PHONE===phone?'admin':'user',accountType:accountTypeInput}},{new:true,upsert:true});
  const token=this.sign({sub:user.id,phone:user.phone,role:user.role,exp:Math.floor(Date.now()/1000)+86400});
  return {accessToken:token,tokenType:'Bearer',expiresIn:86400,user:{id:user.id,phone:user.phone,age:user.age,role:user.role,accountType:user.accountType}};
 }
}

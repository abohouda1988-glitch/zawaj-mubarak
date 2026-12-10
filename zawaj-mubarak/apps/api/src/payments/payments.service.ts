import {BadRequestException,ForbiddenException,Injectable,NotFoundException,UnauthorizedException} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model} from 'mongoose';
import {createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {Introduction,IntroductionDocument} from '../introductions/introduction.schema';
import {Profile,ProfileDocument} from '../profiles/profile.schema';
import {User,UserDocument} from '../auth/user.schema';
import {Payment,PaymentDocument} from './payment.schema';
@Injectable()
export class PaymentsService{
 constructor(@InjectModel(Introduction.name) private intros:Model<IntroductionDocument>,@InjectModel(Profile.name) private profiles:Model<ProfileDocument>,@InjectModel(User.name) private users:Model<UserDocument>,@InjectModel(Payment.name) private payments:Model<PaymentDocument>){}
 async checkout(userId:string,introductionId:string){
  const intro=await this.intros.findById(introductionId);if(!intro)throw new NotFoundException('طلب التعارف غير موجود');
  if(intro.requesterUserId!==userId)throw new ForbiddenException('الدفع متاح لصاحب الطلب فقط');
  if(intro.status!=='accepted')throw new BadRequestException('لا يمكن الدفع قبل قبول الطرفين');
  if(intro.paymentStatus==='paid')return{status:'paid',message:'التواصل مفعّل بالفعل'};
  const existing=await this.payments.findOne({introductionId,status:{$in:['pending','unknown']}}).lean();if(existing)throw new BadRequestException('توجد محاولة دفع سابقة قيد التحقق. لا تبدأ محاولة جديدة حتى تتم مراجعتها.');
  const secret=process.env.PAYMOB_SECRET_KEY;const publicKey=process.env.PAYMOB_PUBLIC_KEY;const methods=(process.env.PAYMOB_PAYMENT_METHOD_IDS||'').split(',').map(x=>Number(x.trim())).filter(x=>Number.isInteger(x)&&x>0);const notify=process.env.PAYMOB_NOTIFICATION_URL;
  if(!secret||!publicKey||!methods.length||!notify||!process.env.PAYMOB_HMAC_SECRET)throw new BadRequestException('إعدادات Paymob غير مكتملة. لم يتم إنشاء عملية دفع.');
  if(!notify.startsWith('https://'))throw new BadRequestException('رابط إشعار الدفع يجب أن يكون HTTPS عاماً');
  const amount=Number(process.env.CONTACT_ACTIVATION_FEE_EGP||25);if(!Number.isFinite(amount)||amount<=0)throw new BadRequestException('قيمة رسوم التفعيل غير صحيحة');
  const user=await this.users.findById(userId).lean();const profile=await this.profiles.findOne({$or:[{ownerId:userId},{subjectConsentBy:userId}]}).lean();
  if(!user?.phone||!profile)throw new BadRequestException('بيانات الحساب غير مكتملة');
  const reference=randomUUID();const payment=await this.payments.create({merchantReference:reference,introductionId,userId,amountCents:Math.round(amount*100),currency:'EGP',status:'pending'});
  const names=String(profile.displayName||'Zawaj User').trim().split(' ');const baseRaw=process.env.PAYMOB_BASE_URL||'https://accept.paymob.com';const base=baseRaw.endsWith('/')?baseRaw.slice(0,-1):baseRaw;
  const payload={amount:payment.amountCents,currency:'EGP',payment_methods:methods,items:[{name:'تفعيل التواصل - زواج مبارك',amount:payment.amountCents,description:'رسوم تفعيل التواصل داخل المنصة',quantity:1}],billing_data:{first_name:names[0]||'User',last_name:names.slice(1).join(' ')||'Zawaj',phone_number:user.phone,city:profile.governorate,country:'EGY',state:profile.governorate},special_reference:reference,extras:{merchant_order_id:reference,introduction_id:introductionId},notification_url:notify,redirection_url:process.env.PAYMOB_REDIRECTION_URL};
  let response:Response;
  try{response=await fetch(base+'/v1/intention/',{method:'POST',headers:{Authorization:'Token '+secret,'Content-Type':'application/json'},body:JSON.stringify(payload)});}catch{await this.payments.updateOne({_id:payment._id},{$set:{status:'unknown'}});throw new BadRequestException('انقطع الاتصال أثناء إنشاء عملية الدفع؛ نتيجتها غير مؤكدة. لا تعاود الدفع حتى تتم مراجعتها.');}
  if(!response.ok){await this.payments.updateOne({_id:payment._id},{$set:{status:'failed'}});throw new BadRequestException('رفضت بوابة الدفع إنشاء العملية. راجع إعدادات Paymob.');}
  const data=await response.json() as {id?:string|number;client_secret?:string};
  if(!data.client_secret){await this.payments.updateOne({_id:payment._id},{$set:{status:'unknown'}});throw new BadRequestException('استجابة بوابة الدفع غير مكتملة؛ لا تعاود الدفع قبل المراجعة.');}
  payment.intentionId=String(data.id||'');await payment.save();
  const url=base+'/unifiedcheckout/?publicKey='+encodeURIComponent(publicKey)+'&clientSecret='+encodeURIComponent(data.client_secret);
  return{status:'pending',amountEgp:amount,checkoutUrl:url,message:'تم إنشاء صفحة الدفع الآمنة. لن يُفعّل التواصل إلا بعد إشعار دفع موثّق من Paymob.'};
 }
 private validHmac(obj:any,provided:string){
  const secret=process.env.PAYMOB_HMAC_SECRET;if(!secret||!provided)return false;
  const fields=[obj.amount_cents,obj.created_at,obj.currency,obj.error_occured,obj.has_parent_transaction,obj.id,obj.integration_id,obj.is_3d_secure,obj.is_auth,obj.is_capture,obj.is_refunded,obj.is_standalone_payment,obj.is_voided,obj.order?.id,obj.owner,obj.pending,obj.source_data?.pan,obj.source_data?.sub_type,obj.source_data?.type,obj.success];
  const raw=fields.map(v=>v===null||v===undefined?'':String(v)).join('');
  const expected=createHmac('sha512',secret).update(raw).digest('hex');
  const a=Buffer.from(expected,'hex');let b:Buffer;try{b=Buffer.from(provided,'hex')}catch{return false;}
  return a.length===b.length&&timingSafeEqual(a,b);
 }
 async handlePaymobCallback(body:any,hmac:string){
  const obj=body?.obj;if(!obj||!this.validHmac(obj,hmac))throw new UnauthorizedException('توقيع إشعار الدفع غير صحيح');
  const reference=String(obj.order?.merchant_order_id||obj.merchant_order_id||obj.special_reference||'');
  if(!reference)throw new BadRequestException('مرجع عملية الدفع غير موجود');
  const payment=await this.payments.findOne({merchantReference:reference});if(!payment)throw new NotFoundException('عملية الدفع غير معروفة');
  if(Number(obj.amount_cents)!==payment.amountCents||String(obj.currency)!==payment.currency)throw new BadRequestException('قيمة أو عملة عملية الدفع لا تطابق الطلب');
  const allowedMethods=(process.env.PAYMOB_PAYMENT_METHOD_IDS||'').split(',').map(x=>Number(x.trim())).filter(x=>Number.isInteger(x));
  if(allowedMethods.length&&!allowedMethods.includes(Number(obj.integration_id)))throw new BadRequestException('معرّف وسيلة الدفع لا يطابق إعدادات المنصة');
  const success=obj.success===true&&obj.pending===false&&obj.error_occured===false;
  if(!success){await this.payments.updateOne({_id:payment._id,status:{$in:['pending','unknown']}},{$set:{status:'failed',paymobTransactionId:String(obj.id)}});return{received:true,paid:false};}
  if(payment.status==='paid'&&payment.paymobTransactionId!==String(obj.id))throw new BadRequestException('تعارض في مرجع معاملة الدفع');
  const updated=payment.status==='paid'?payment:await this.payments.findOneAndUpdate({_id:payment._id,status:{$in:['pending','unknown']},paymobTransactionId:{$exists:false}},{$set:{status:'paid',paymobTransactionId:String(obj.id)}},{new:true});
  if(updated||payment.status==='paid')await this.intros.updateOne({_id:payment.introductionId,status:'accepted',paymentStatus:'unpaid'},{$set:{paymentStatus:'paid',paymentReference:reference}});
  return{received:true,paid:!!updated||payment.status==='paid',duplicate:payment.status==='paid'};
 }
}

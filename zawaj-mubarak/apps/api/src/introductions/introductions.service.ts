import {BadRequestException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model} from 'mongoose';
import {Profile,ProfileDocument} from '../profiles/profile.schema';
import {Introduction,IntroductionDocument} from './introduction.schema';
import {Message,MessageDocument} from './message.schema';
@Injectable()
export class IntroductionsService {
 constructor(@InjectModel(Profile.name) private profiles:Model<ProfileDocument>,@InjectModel(Introduction.name) private intros:Model<IntroductionDocument>,@InjectModel(Message.name) private messages:Model<MessageDocument>){}
 async create(userId:string,targetProfileId:string){
  const own=await this.profiles.findOne({ownerId:userId,publicationStatus:'approved'}).lean();
  if(!own)throw new BadRequestException('يجب اعتماد استمارتك أولاً قبل طلب التعارف');
  if(String(own._id)===targetProfileId)throw new BadRequestException('لا يمكنك إرسال طلب لنفسك');
  const target=await this.profiles.findOne({_id:targetProfileId,publicationStatus:'approved',isPrivate:false}).lean();
  if(!target)throw new NotFoundException('الاستمارة غير متاحة');
  if(String(target.ownerId)===userId)throw new BadRequestException('لا يمكنك إرسال طلب لنفسك');
  const exists=await this.intros.findOne({requesterUserId:userId,targetProfileId}).lean();
  if(exists)throw new BadRequestException('سبق إرسال طلب لهذا الطرف');
  const row=await this.intros.create({requesterUserId:userId,targetUserId:target.ownerId,requesterProfileId:String(own._id),targetProfileId,status:'pending',paymentStatus:'unpaid'});
  return {id:row.id,status:row.status,message:'تم إرسال طلب التعارف مجاناً، وفي انتظار رد الطرف الآخر.'};
 }
 async list(userId:string){return this.intros.find({$or:[{requesterUserId:userId},{targetUserId:userId}]}).sort({createdAt:-1}).limit(100).lean();}
 async respond(userId:string,id:string,decision:'accepted'|'rejected'){
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('الطلب غير موجود');
  if(row.targetUserId!==userId)throw new ForbiddenException('هذا الطلب ليس موجهاً إليك');
  if(row.status!=='pending')throw new BadRequestException('تم الرد على هذا الطلب من قبل');
  row.status=decision;await row.save();return {id:row.id,status:row.status,paymentStatus:row.paymentStatus};
 }
 async requestPayment(userId:string,id:string){
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('الطلب غير موجود');
  if(row.requesterUserId!==userId)throw new ForbiddenException('الدفع متاح لصاحب الطلب فقط');
  if(row.status!=='accepted')throw new BadRequestException('لا يمكن تفعيل التواصل قبل قبول الطرفين');
  if(row.paymentStatus==='paid')return {status:'paid',message:'التواصل مفعّل بالفعل'};
  const amount=Number(process.env.CONTACT_ACTIVATION_FEE_EGP||25);
  if(!Number.isFinite(amount)||amount<=0)throw new BadRequestException('قيمة التفعيل غير مضبوطة');
  if(!process.env.PAYMENT_PROVIDER||!process.env.PAYMENT_WEBHOOK_SECRET)throw new BadRequestException('بوابة الدفع غير مهيأة بعد؛ لم يتم تحصيل أي مبلغ');
  return {status:'provider_setup_required',amountEgp:amount,message:'تم ضبط متغيرات بوابة الدفع، لكن موصل مزود الدفع لم يُفعّل بعد. لا تحوّل أموالاً خارج المنصة.'};
 }
 async sendMessage(userId:string,id:string,body:string){
  const text=String(body||'').trim();if(!text||text.length>2000)throw new BadRequestException('الرسالة مطلوبة وبحد أقصى 2000 حرف');
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('المحادثة غير موجودة');
  if(row.requesterUserId!==userId&&row.targetUserId!==userId)throw new ForbiddenException('غير مصرح');
  if(row.status!=='accepted'||row.paymentStatus!=='paid')throw new BadRequestException('الرسائل تفتح بعد قبول الطرفين وتفعيل الدفع فقط');
  const message=await this.messages.create({introductionId:id,senderUserId:userId,body:text});
  return {id:message.id,createdAt:message.get('createdAt')};
 }
 async getMessages(userId:string,id:string){
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('المحادثة غير موجودة');
  if(row.requesterUserId!==userId&&row.targetUserId!==userId)throw new ForbiddenException('غير مصرح');
  if(row.status!=='accepted'||row.paymentStatus!=='paid')throw new BadRequestException('المحادثة غير مفعلة');
  return this.messages.find({introductionId:id}).sort({createdAt:1}).limit(200).select('senderUserId body createdAt read').lean();
 }
 async setPhoneConsent(userId:string,id:string,granted:boolean){
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('الطلب غير موجود');
  if(row.requesterUserId!==userId&&row.targetUserId!==userId)throw new ForbiddenException('غير مصرح');
  if(row.status!=='accepted'||row.paymentStatus!=='paid')throw new BadRequestException('يلزم قبول الطلب وتفعيل التواصل أولاً');
  if(row.requesterUserId===userId)row.requesterPhoneConsent=granted;else row.targetPhoneConsent=granted;
  await row.save();
  if(row.requesterPhoneConsent&&row.targetPhoneConsent)return {message:'وافق الطرفان على مشاركة الرقم. تفعيل عرض الرقم يحتاج ربط بيانات الهاتف الموثقة.'};
  return {message:'تم تسجيل اختيارك. لن يظهر رقمك إلا بعد موافقة الطرفين.'};
 }
}

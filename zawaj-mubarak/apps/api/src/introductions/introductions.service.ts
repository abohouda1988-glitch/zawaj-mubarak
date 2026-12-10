import {BadRequestException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model} from 'mongoose';
import {Profile,ProfileDocument} from '../profiles/profile.schema';
import {User,UserDocument} from '../auth/user.schema';
import {Consent,ConsentDocument} from '../consents/consent.schema';
import {Introduction,IntroductionDocument} from './introduction.schema';
import {Message,MessageDocument} from './message.schema';
import {Block,BlockDocument} from '../safety/block.schema';
@Injectable()
export class IntroductionsService {
 constructor(@InjectModel(Profile.name) private profiles:Model<ProfileDocument>,@InjectModel(User.name) private users:Model<UserDocument>,@InjectModel(Consent.name) private consents:Model<ConsentDocument>,@InjectModel(Introduction.name) private intros:Model<IntroductionDocument>,@InjectModel(Message.name) private messages:Model<MessageDocument>,@InjectModel(Block.name) private blocks:Model<BlockDocument>){}
 private async assertNotBlocked(a:string,b:string){if(await this.blocks.exists({$or:[{blockerUserId:a,blockedUserId:b},{blockerUserId:b,blockedUserId:a}]}))throw new ForbiddenException('التواصل بين الحسابين غير متاح بسبب الحظر');}
 async create(userId:string,targetProfileId:string){
  const own=await this.profiles.findOne({$or:[{ownerId:userId},{subjectConsentBy:userId}],publicationStatus:'approved'}).lean();if(!own)throw new BadRequestException('يجب اعتماد استمارتك أولاً قبل طلب التعارف');
  if(own.subjectType==='bride'&&own.subjectConsentBy!==userId)throw new ForbiddenException('يجب أن تستخدم العروسة حسابها الشخصي لإرسال طلبات التعارف');
  if(String(own._id)===targetProfileId)throw new BadRequestException('لا يمكنك إرسال طلب لنفسك');
  const target=await this.profiles.findOne({_id:targetProfileId,publicationStatus:'approved',isPrivate:false}).lean();if(!target)throw new NotFoundException('الاستمارة غير متاحة');
  const targetUserId=target.subjectType==='bride'&&target.subjectConsentBy?target.subjectConsentBy:target.ownerId;
  if(targetUserId===userId)throw new BadRequestException('لا يمكنك إرسال طلب لنفسك');
  await this.assertNotBlocked(userId,targetUserId);
  const exists=await this.intros.findOne({requesterUserId:userId,targetProfileId}).lean();if(exists)throw new BadRequestException('سبق إرسال طلب لهذا الطرف');
  const row=await this.intros.create({requesterUserId:userId,targetUserId,requesterProfileId:String(own._id),targetProfileId,status:'pending',paymentStatus:'unpaid'});
  return{id:row.id,status:row.status,message:'تم إرسال طلب التعارف مجاناً، وفي انتظار رد الطرف الآخر.'};
 }
 async list(userId:string):Promise<any[]>{const rows=await this.intros.find({$or:[{requesterUserId:userId},{targetUserId:userId}]}).sort({createdAt:-1}).limit(100).lean();return rows.map(row=>({...row,direction:row.targetUserId===userId?'incoming':'outgoing'}));}
 async respond(userId:string,id:string,decision:'accepted'|'rejected'){
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('الطلب غير موجود');
  if(row.targetUserId!==userId)throw new ForbiddenException('هذا الطلب ليس موجهاً إليك');
  await this.assertNotBlocked(row.requesterUserId,row.targetUserId);
  if(row.status!=='pending')throw new BadRequestException('تم الرد على هذا الطلب من قبل');
  row.status=decision;await row.save();return{id:row.id,status:row.status,paymentStatus:row.paymentStatus};
 }
 async requestPayment(userId:string,id:string){
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('الطلب غير موجود');
  if(row.requesterUserId!==userId)throw new ForbiddenException('الدفع متاح لصاحب الطلب فقط');
  if(row.status!=='accepted')throw new BadRequestException('لا يمكن تفعيل التواصل قبل قبول الطرفين');
  if(row.paymentStatus==='paid')return{status:'paid',message:'التواصل مفعّل بالفعل'};
  const amount=Number(process.env.CONTACT_ACTIVATION_FEE_EGP||25);if(!Number.isFinite(amount)||amount<=0)throw new BadRequestException('قيمة التفعيل غير مضبوطة');
  throw new BadRequestException('بوابة الدفع الحقيقية غير مربوطة. لم يتم تحصيل أي مبلغ أو فتح المحادثة.');
 }
 async sendMessage(userId:string,id:string,body:string){
  const text=String(body||'').trim();if(!text||text.length>2000)throw new BadRequestException('الرسالة مطلوبة وبحد أقصى 2000 حرف');
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('المحادثة غير موجودة');
  if(row.requesterUserId!==userId&&row.targetUserId!==userId)throw new ForbiddenException('غير مصرح');
  await this.assertNotBlocked(row.requesterUserId,row.targetUserId);
  if(row.status!=='accepted'||row.paymentStatus!=='paid')throw new BadRequestException('الرسائل تفتح بعد قبول الطرفين وتفعيل الدفع فقط');
  const message=await this.messages.create({introductionId:id,senderUserId:userId,body:text});return{id:message.id,createdAt:message.get('createdAt')};
 }
 async getMessages(userId:string,id:string){
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('المحادثة غير موجودة');
  if(row.requesterUserId!==userId&&row.targetUserId!==userId)throw new ForbiddenException('غير مصرح');
  await this.assertNotBlocked(row.requesterUserId,row.targetUserId);
  if(row.status!=='accepted'||row.paymentStatus!=='paid')throw new BadRequestException('المحادثة غير مفعلة');
  return this.messages.find({introductionId:id}).sort({createdAt:1}).limit(200).select('senderUserId body createdAt read').lean();
 }
 async setPhoneConsent(userId:string,id:string,granted:boolean){
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('الطلب غير موجود');
  if(row.requesterUserId!==userId&&row.targetUserId!==userId)throw new ForbiddenException('غير مصرح');
  await this.assertNotBlocked(row.requesterUserId,row.targetUserId);
  if(row.status!=='accepted'||row.paymentStatus!=='paid')throw new BadRequestException('يلزم قبول الطلب وتفعيل التواصل أولاً');
  if(row.requesterUserId===userId)row.requesterPhoneConsent=granted;else row.targetPhoneConsent=granted;
  await row.save();
  await this.consents.create({userId,profileId:row.requesterUserId===userId?row.requesterProfileId:row.targetProfileId,consentType:'phone_sharing',granted,policyVersion:process.env.CONSENT_POLICY_VERSION||'1.0'});
  return{message:row.requesterPhoneConsent&&row.targetPhoneConsent?'وافق الطرفان. يمكن الآن طلب عرض بيانات الهاتف الموثقة.':'تم تسجيل اختيارك. لن يظهر أي رقم إلا بعد موافقة الطرفين.'};
 }
 async sharedPhones(userId:string,id:string){
  const row=await this.intros.findById(id);if(!row)throw new NotFoundException('الطلب غير موجود');
  if(row.requesterUserId!==userId&&row.targetUserId!==userId)throw new ForbiddenException('غير مصرح');
  await this.assertNotBlocked(row.requesterUserId,row.targetUserId);
  if(row.status!=='accepted'||row.paymentStatus!=='paid'||!row.requesterPhoneConsent||!row.targetPhoneConsent)throw new ForbiddenException('لا يمكن عرض الرقم قبل قبول الطرفين وتفعيل التواصل وموافقة الطرفين على مشاركة الهاتف');
  const [a,b]=await Promise.all([this.users.findById(row.requesterUserId).select('phone').lean(),this.users.findById(row.targetUserId).select('phone').lean()]);
  return{requesterPhone:a?.phone||null,targetPhone:b?.phone||null};
 }
}

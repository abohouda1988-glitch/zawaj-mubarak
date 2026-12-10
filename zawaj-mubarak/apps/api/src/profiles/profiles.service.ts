import {BadRequestException,Injectable,NotFoundException} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model} from 'mongoose';
import {Profile,ProfileDocument} from './profile.schema';
import {User,UserDocument} from '../auth/user.schema';
import {Consent,ConsentDocument} from '../consents/consent.schema';
@Injectable()
export class ProfilesService{
 constructor(@InjectModel(Profile.name) private model:Model<ProfileDocument>,@InjectModel(User.name) private users:Model<UserDocument>,@InjectModel(Consent.name) private consents:Model<ConsentDocument>){}
 async create(ownerId:string,input:Record<string,unknown>){
  const required=['subjectType','displayName','age','governorate','maritalStatus','education','about'];
  for(const field of required)if(input[field]===undefined||input[field]==='')throw new BadRequestException('حقل مطلوب: '+field);
  if(!['groom','bride'].includes(String(input.subjectType)))throw new BadRequestException('نوع الاستمارة غير صحيح');
  const age=Number(input.age);if(!Number.isInteger(age)||age<18||age>100)throw new BadRequestException('التسجيل متاح للبالغين من 18 سنة فقط');
  const user=await this.users.findById(ownerId).lean();if(!user||!user.active||!user.phoneVerified)throw new BadRequestException('الحساب غير موثق');
  if(user.accountType!=='guardian'&&age!==user.age)throw new BadRequestException('سن الاستمارة يجب أن يطابق السن المسجل في الحساب');
  if(input.subjectType==='groom'&&(user.accountType!=='groom'||input.subjectConsent!==true))throw new BadRequestException('يلزم حساب عريس وموافقة شخصية صريحة');
  if(input.subjectType==='bride'&&!['bride','guardian'].includes(user.accountType))throw new BadRequestException('يلزم حساب عروسة أو ولي أمر لإنشاء هذه الاستمارة');
  if(input.subjectType==='bride'&&user.accountType==='bride'&&input.subjectConsent!==true)throw new BadRequestException('موافقة العروسة الشخصية مطلوبة');
  const existing=await this.model.findOne({ownerId,publicationStatus:{$ne:'withdrawn'}}).lean();if(existing)throw new BadRequestException('لديك استمارة بالفعل؛ تواصل مع الإدارة لتعديلها');
  const brideConsent=input.subjectType==='bride'&&user.accountType==='bride'&&input.subjectConsent===true;
  const profile=await this.model.create({ownerId,subjectType:input.subjectType as 'groom'|'bride',displayName:String(input.displayName),age,governorate:String(input.governorate),maritalStatus:String(input.maritalStatus),education:String(input.education),about:String(input.about),subjectConsent:input.subjectType==='groom'||brideConsent,subjectConsentBy:brideConsent?ownerId:undefined,subjectConsentAt:brideConsent?new Date():undefined,isPrivate:input.isPrivate===true,publicationStatus:'pending'} as any) as ProfileDocument;
  await this.consents.create([{userId:ownerId,profileId:String(profile._id),consentType:'profile_submission',granted:true,policyVersion:process.env.CONSENT_POLICY_VERSION||'1.0'},{userId:ownerId,profileId:String(profile._id),consentType:'public_visibility',granted:input.isPrivate!==true,policyVersion:process.env.CONSENT_POLICY_VERSION||'1.0'}]);
  return{id:profile.id,publicationStatus:profile.publicationStatus,requiresBrideConsent:input.subjectType==='bride'&&!brideConsent,message:input.subjectType==='bride'&&!brideConsent?'تم استلام الاستمارة. يجب أن تسجل العروسة البالغة بنفسها وتمنح الموافقة قبل مراجعة النشر.':'تم استلام الاستمارة وهي قيد مراجعة الإدارة.'};
 }
 async grantBrideConsent(userId:string,profileId:string){
  const [user,profile]=await Promise.all([this.users.findById(userId).lean(),this.model.findById(profileId)]);
  if(!user||!user.active||!user.phoneVerified||user.accountType!=='bride'||user.age<18)throw new BadRequestException('الموافقة متاحة لحساب عروسة بالغة موثق برقم الهاتف فقط');
  if(!profile||profile.subjectType!=='bride')throw new NotFoundException('استمارة العروسة غير موجودة');
  if(user.age!==profile.age)throw new BadRequestException('سن الحساب الموثق يجب أن يطابق سن صاحبة الاستمارة');
  if(profile.subjectConsent)throw new BadRequestException('الموافقة مسجلة بالفعل');
  if(profile.subjectConsent)throw new BadRequestException('الموافقة مسجلة بالفعل');
  profile.subjectConsent=true;profile.subjectConsentBy=userId;profile.subjectConsentAt=new Date();await profile.save();
  await this.consents.create({userId,profileId:String(profile._id),consentType:'profile_submission',granted:true,policyVersion:process.env.CONSENT_POLICY_VERSION||'1.0',source:'bride_verified_account'});
  return{message:'تم تسجيل موافقتك الشخصية. ستراجع الإدارة الاستمارة قبل النشر.'};
 }
 async revokeBrideConsent(userId:string,profileId:string){const profile=await this.model.findById(profileId);if(!profile||profile.subjectType!=='bride')throw new NotFoundException('استمارة العروسة غير موجودة');if(profile.subjectConsentBy!==userId)throw new BadRequestException('سحب الموافقة متاح للعروسة التي سجلت الموافقة فقط');profile.subjectConsent=false;profile.subjectConsentBy=undefined;profile.subjectConsentAt=undefined;profile.isPrivate=true;profile.publicationStatus='pending';await profile.save();await this.consents.create({userId,profileId:String(profile._id),consentType:'profile_submission',granted:false,policyVersion:process.env.CONSENT_POLICY_VERSION||'1.0',source:'bride_withdrawal'});return{message:'تم سحب موافقتك وإخفاء الاستمارة فوراً من البحث العام.'};}
 async setPrivacy(ownerId:string,isPrivate:boolean){const profile=await this.model.findOne({ownerId});if(!profile)throw new NotFoundException('لا توجد استمارة مرتبطة بحسابك');if(!isPrivate&&profile.publicationStatus!=='approved')throw new BadRequestException('لا يمكن إظهار الاستمارة قبل اعتماد الإدارة');profile.isPrivate=isPrivate;await profile.save();await this.consents.create({userId:ownerId,profileId:String(profile._id),consentType:'public_visibility',granted:!isPrivate,policyVersion:process.env.CONSENT_POLICY_VERSION||'1.0'});return{isPrivate:profile.isPrivate,message:isPrivate?'تم إخفاء استمارتك من البحث العام.':'تم تفعيل الظهور العام بعد اعتماد الإدارة.'};}
 async withdraw(ownerId:string){const profile=await this.model.findOne({ownerId});if(!profile)throw new NotFoundException('لا توجد استمارة مرتبطة بحسابك');profile.isPrivate=true;profile.publicationStatus='withdrawn';await profile.save();await this.consents.create({userId:ownerId,profileId:String(profile._id),consentType:'profile_submission',granted:false,policyVersion:process.env.CONSENT_POLICY_VERSION||'1.0'});return{message:'تم سحب الاستمارة وإخفاؤها من البحث العام.'};}
 async listMine(ownerId:string){return this.model.find({$or:[{ownerId},{subjectConsentBy:ownerId}]}).select('subjectType displayName age governorate maritalStatus education about publicationStatus isPrivate subjectConsent createdAt').sort({createdAt:-1}).limit(5).lean();}
 async listPending(){return this.model.find({publicationStatus:'pending'}).select('subjectType displayName age governorate maritalStatus education about isPrivate subjectConsent createdAt').sort({createdAt:1}).limit(100).lean();}
 async search(filters:{governorate?:string;subjectType?:string}){const query:Record<string,unknown>={publicationStatus:'approved',isPrivate:false};if(filters.governorate)query.governorate=filters.governorate;if(filters.subjectType&&['groom','bride'].includes(filters.subjectType))query.subjectType=filters.subjectType;return this.model.find(query).select('subjectType displayName age governorate maritalStatus education about createdAt').sort({createdAt:-1}).limit(50).lean();}
 async getPublic(id:string){const profile=await this.model.findOne({_id:id,publicationStatus:'approved',isPrivate:false}).select('subjectType displayName age governorate maritalStatus education about createdAt').lean();if(!profile)throw new NotFoundException('الاستمارة غير متاحة');return profile;}
 async review(id:string,decision:'approved'|'rejected'){const current=await this.model.findById(id);if(!current)throw new NotFoundException('الاستمارة غير موجودة');if(decision==='approved'&&current.subjectType==='bride'&&!current.subjectConsent)throw new BadRequestException('لا يمكن نشر استمارة العروسة قبل تسجيل موافقتها الشخصية');current.publicationStatus=decision;await current.save();return{id:current.id,publicationStatus:current.publicationStatus};}
}

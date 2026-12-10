import {BadRequestException,Injectable,NotFoundException} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model} from 'mongoose';
import {Profile,ProfileDocument} from '../profiles/profile.schema';
import {Block,BlockDocument} from './block.schema';
@Injectable()
export class SafetyService{
 constructor(@InjectModel(Profile.name) private profiles:Model<ProfileDocument>,@InjectModel(Block.name) private blocks:Model<BlockDocument>){}
 async block(userId:string,targetProfileId:string){
  const profile=await this.profiles.findOne({_id:targetProfileId,publicationStatus:'approved'}).lean();if(!profile)throw new NotFoundException('الاستمارة غير متاحة');
  const targetUserId=profile.subjectType==='bride'&&profile.subjectConsentBy?profile.subjectConsentBy:profile.ownerId;
  if(targetUserId===userId)throw new BadRequestException('لا يمكنك حظر حسابك');
  await this.blocks.updateOne({blockerUserId:userId,blockedUserId:targetUserId},{$setOnInsert:{blockerUserId:userId,blockedUserId:targetUserId,targetProfileId}},{upsert:true});
  return{message:'تم حظر الحساب. لن يمكنه إرسال طلبات تعارف أو رسائل إليك.'};
 }
 async unblock(userId:string,blockedUserId:string){await this.blocks.deleteOne({blockerUserId:userId,blockedUserId});return{message:'تم إلغاء الحظر.'};}
 async list(userId:string){return this.blocks.find({blockerUserId:userId}).select('blockedUserId targetProfileId createdAt').sort({createdAt:-1}).lean();}
 async isBlocked(a:string,b:string){return !!(await this.blocks.exists({$or:[{blockerUserId:a,blockedUserId:b},{blockerUserId:b,blockedUserId:a}]}));}
}

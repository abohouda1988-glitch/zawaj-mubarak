import {BadRequestException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model} from 'mongoose';
import {Profile,ProfileDocument} from '../profiles/profile.schema';
import {Report,ReportDocument} from './report.schema';
@Injectable()
export class ReportsService{
 constructor(@InjectModel(Profile.name) private profiles:Model<ProfileDocument>,@InjectModel(Report.name) private reports:Model<ReportDocument>){}
 async create(userId:string,input:{targetProfileId:string;reason:string;details?:string}){
  if(!['fake','harassment','underage','privacy','other'].includes(input.reason))throw new BadRequestException('سبب البلاغ غير صحيح');
  const profile=await this.profiles.findById(input.targetProfileId).lean();if(!profile||profile.publicationStatus!=='approved')throw new NotFoundException('الاستمارة غير متاحة');
  if(profile.ownerId===userId||profile.subjectConsentBy===userId)throw new ForbiddenException('لا يمكنك الإبلاغ عن استمارتك');
  const existing=await this.reports.findOne({reporterUserId:userId,targetProfileId:input.targetProfileId}).lean();if(existing)throw new BadRequestException('سبق إرسال بلاغ عن هذه الاستمارة');
  const report=await this.reports.create({reporterUserId:userId,targetProfileId:input.targetProfileId,reason:input.reason,details:String(input.details||'').slice(0,1000),status:'open'});
  return{id:report.id,status:report.status,message:'تم استلام البلاغ وسيُراجع بواسطة الإدارة.'};
 }
 async listOpen(){return this.reports.find({status:'open'}).sort({createdAt:1}).limit(200).lean();}
 async review(adminId:string,id:string,decision:'resolved'|'dismissed',note?:string){const report=await this.reports.findById(id);if(!report)throw new NotFoundException('البلاغ غير موجود');if(report.status!=='open')throw new BadRequestException('تمت مراجعة البلاغ من قبل');report.status=decision;report.reviewedBy=adminId;report.reviewNote=String(note||'').slice(0,1000);await report.save();return{id:report.id,status:report.status};}
}

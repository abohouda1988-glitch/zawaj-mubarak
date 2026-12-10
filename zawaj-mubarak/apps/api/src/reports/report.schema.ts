import {Prop,Schema,SchemaFactory} from '@nestjs/mongoose';
import {HydratedDocument} from 'mongoose';
export type ReportDocument=HydratedDocument<Report>;
@Schema({timestamps:true,versionKey:false})
export class Report{
 @Prop({required:true,index:true}) reporterUserId!:string;
 @Prop({required:true,index:true}) targetProfileId!:string;
 @Prop({required:true,enum:['fake','harassment','underage','privacy','other']}) reason!:string;
 @Prop({maxlength:1000,default:''}) details!:string;
 @Prop({required:true,enum:['open','resolved','dismissed'],default:'open'}) status!:string;
 @Prop() reviewedBy?:string;
 @Prop() reviewNote?:string;
}
export const ReportSchema=SchemaFactory.createForClass(Report);
ReportSchema.index({reporterUserId:1,targetProfileId:1},{unique:true});

import { Prop,Schema,SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type IntroductionDocument=HydratedDocument<Introduction>;
@Schema({timestamps:true,versionKey:false})
export class Introduction {
 @Prop({required:true,index:true}) requesterUserId!:string;
 @Prop({required:true,index:true}) targetUserId!:string;
 @Prop({required:true}) requesterProfileId!:string;
 @Prop({required:true}) targetProfileId!:string;
 @Prop({required:true,enum:['pending','accepted','rejected','cancelled'],default:'pending'}) status!:string;
 @Prop({required:true,enum:['unpaid','pending_review','paid','refunded'],default:'unpaid'}) paymentStatus!:string;
 @Prop({default:null}) paymentReference?:string;
 @Prop({default:false}) requesterPhoneConsent!:boolean;
 @Prop({default:false}) targetPhoneConsent!:boolean;
}
export const IntroductionSchema=SchemaFactory.createForClass(Introduction);
IntroductionSchema.index({requesterUserId:1,targetProfileId:1},{unique:true});
IntroductionSchema.index({requesterUserId:1,status:1});
IntroductionSchema.index({targetUserId:1,status:1});

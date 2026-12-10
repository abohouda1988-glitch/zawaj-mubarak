import {Prop,Schema,SchemaFactory} from '@nestjs/mongoose';
import {HydratedDocument} from 'mongoose';
export type PaymentDocument=HydratedDocument<Payment>;
@Schema({timestamps:true,versionKey:false})
export class Payment{
 @Prop({required:true,index:true,unique:true}) merchantReference!:string;
 @Prop({required:true,index:true}) introductionId!:string;
 @Prop({required:true,index:true}) userId!:string;
 @Prop({required:true}) amountCents!:number;
 @Prop({required:true,default:'EGP'}) currency!:string;
 @Prop({required:true,enum:['pending_review','paid','rejected','refunded'],default:'pending_review'}) status!:string;
 @Prop({required:true,trim:true,maxlength:120}) transferReference!:string;
 @Prop({required:true,trim:true,maxlength:1000}) proofNote!:string;
 @Prop() reviewedBy?:string;
 @Prop() reviewedAt?:Date;
 @Prop() reviewNote?:string;
}
export const PaymentSchema=SchemaFactory.createForClass(Payment);
PaymentSchema.index({introductionId:1,status:1});
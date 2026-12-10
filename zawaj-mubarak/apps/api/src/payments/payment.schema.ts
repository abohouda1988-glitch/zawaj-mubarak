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
 @Prop({required:true,enum:['pending','paid','failed','refunded'],default:'pending'}) status!:string;
 @Prop({default:null}) intentionId?:string;
 @Prop({default:null}) paymobTransactionId?:string;
}
export const PaymentSchema=SchemaFactory.createForClass(Payment);
PaymentSchema.index({paymobTransactionId:1},{unique:true,sparse:true});

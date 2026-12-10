import {Prop,Schema,SchemaFactory} from '@nestjs/mongoose';
import {HydratedDocument} from 'mongoose';
export type ConsentDocument=HydratedDocument<Consent>;
@Schema({timestamps:true,versionKey:false})
export class Consent {
 @Prop({required:true,index:true}) userId!:string;
 @Prop({required:true,index:true}) profileId!:string;
 @Prop({required:true,enum:['profile_submission','public_visibility','phone_sharing']}) consentType!:string;
 @Prop({required:true}) granted!:boolean;
 @Prop({required:true}) policyVersion!:string;
 @Prop({default:'web'}) source!:string;
}
export const ConsentSchema=SchemaFactory.createForClass(Consent);
ConsentSchema.index({userId:1,profileId:1,consentType:1,createdAt:-1});

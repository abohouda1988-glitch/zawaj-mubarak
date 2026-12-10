import { Prop,Schema,SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type MessageDocument=HydratedDocument<Message>;
@Schema({timestamps:true,versionKey:false})
export class Message {
 @Prop({required:true,index:true}) introductionId!:string;
 @Prop({required:true,index:true}) senderUserId!:string;
 @Prop({required:true,maxlength:2000}) body!:string;
 @Prop({default:false}) read!:boolean;
}
export const MessageSchema=SchemaFactory.createForClass(Message);
MessageSchema.index({introductionId:1,createdAt:1});

import {Prop,Schema,SchemaFactory} from '@nestjs/mongoose';
import {HydratedDocument} from 'mongoose';
export type UserDocument=HydratedDocument<User>;
@Schema({timestamps:true,versionKey:false})
export class User{
 @Prop({required:true,unique:true,trim:true}) phone!:string;
 @Prop({required:true,min:18,max:100}) age!:number;
 @Prop({required:true,enum:['groom','bride','guardian']}) accountType!: 'groom'|'bride'|'guardian';
 @Prop({required:true,default:false}) phoneVerified!:boolean;
 @Prop({required:true,select:false}) passwordHash!:string;
 @Prop({required:true,enum:['user','admin'],default:'user'}) role!: 'user'|'admin';
 @Prop({default:true}) active!:boolean;
}
export const UserSchema=SchemaFactory.createForClass(User);
UserSchema.index({phone:1},{unique:true});
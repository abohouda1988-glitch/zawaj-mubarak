import {Prop,Schema,SchemaFactory} from '@nestjs/mongoose';
import {HydratedDocument} from 'mongoose';
export type BlockDocument=HydratedDocument<Block>;
@Schema({timestamps:true,versionKey:false})
export class Block{
 @Prop({required:true,index:true}) blockerUserId!:string;
 @Prop({required:true,index:true}) blockedUserId!:string;
 @Prop({required:true}) targetProfileId!:string;
}
export const BlockSchema=SchemaFactory.createForClass(Block);
BlockSchema.index({blockerUserId:1,blockedUserId:1},{unique:true});

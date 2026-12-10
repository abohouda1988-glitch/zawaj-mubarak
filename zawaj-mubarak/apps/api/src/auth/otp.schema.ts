import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type OtpChallengeDocument = HydratedDocument<OtpChallenge>;
@Schema({ timestamps: true, versionKey: false })
export class OtpChallenge {
 createdAt!: Date;
 updatedAt!: Date;
 @Prop({ required: true, index: true }) phone!: string;
 @Prop({ required: true }) codeHash!: string;
 @Prop({ required: true, expires: 0 }) expiresAt!: Date;
 @Prop({ required: true, default: 0 }) attempts!: number;
 @Prop({ required: true, default: false }) consumed!: boolean;
}
export const OtpChallengeSchema = SchemaFactory.createForClass(OtpChallenge);
OtpChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

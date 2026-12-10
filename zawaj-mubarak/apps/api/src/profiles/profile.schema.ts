import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type ProfileDocument = HydratedDocument<Profile>;
@Schema({ timestamps: true, versionKey: false })
export class Profile {
 @Prop({ required: true, index: true }) ownerId!: string;
 @Prop({ required: true, enum: ['groom','bride'] }) subjectType!: 'groom'|'bride';
 @Prop({ required: true, trim: true, minlength: 2, maxlength: 60 }) displayName!: string;
 @Prop({ required: true, min: 18, max: 100 }) age!: number;
 @Prop({ required: true, trim: true, maxlength: 40 }) governorate!: string;
 @Prop({ required: true, trim: true, maxlength: 40 }) maritalStatus!: string;
 @Prop({ required: true, trim: true, maxlength: 80 }) education!: string;
 @Prop({ required: true, trim: true, maxlength: 1000 }) about!: string;
 @Prop({ required: true, enum: ['pending','approved','rejected','withdrawn'], default: 'pending' }) publicationStatus!: 'pending'|'approved'|'rejected'|'withdrawn';
 @Prop({ required: true, default: false }) subjectConsent!: boolean;
 @Prop() subjectConsentBy?: string;
 @Prop() subjectConsentAt?: Date;
 @Prop({ default: false }) phoneShareConsent!: boolean;
 @Prop({ default: false }) isPrivate!: boolean;
}
export const ProfileSchema = SchemaFactory.createForClass(Profile);
ProfileSchema.index({ publicationStatus: 1, isPrivate: 1, governorate: 1, subjectType: 1 });
ProfileSchema.index({ ownerId: 1, createdAt: -1 });

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User,UserSchema } from './user.schema';
import { OtpChallenge,OtpChallengeSchema } from './otp.schema';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
@Module({imports:[MongooseModule.forFeature([{name:User.name,schema:UserSchema},{name:OtpChallenge.name,schema:OtpChallengeSchema}])],controllers:[AuthController],providers:[AuthService],exports:[AuthService]})
export class AuthModule {}

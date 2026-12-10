import {Module} from '@nestjs/common';
import {ConfigModule} from '@nestjs/config';
import {MongooseModule} from '@nestjs/mongoose';
import {HealthController} from './health.controller';
import {ProfilesModule} from './profiles/profiles.module';
import {AuthModule} from './auth/auth.module';
import {IntroductionsModule} from './introductions/introductions.module';
import {PaymentsModule} from './payments/payments.module';
@Module({imports:[ConfigModule.forRoot({isGlobal:true}),MongooseModule.forRoot(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/zawaj_mubarak'),AuthModule,ProfilesModule,IntroductionsModule,PaymentsModule],controllers:[HealthController]})
export class AppModule{}

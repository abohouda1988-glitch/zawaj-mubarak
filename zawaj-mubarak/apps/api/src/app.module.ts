import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { HealthController } from './health.controller';
import { ProfilesModule } from './profiles/profiles.module';

@Module({
 imports: [
  ConfigModule.forRoot({ isGlobal: true }),
  MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zawaj_mubarak'),
  ProfilesModule,
 ],
 controllers: [HealthController],
})
export class AppModule {}

import {Module} from '@nestjs/common';
import {MongooseModule} from '@nestjs/mongoose';
import {Profile,ProfileSchema} from './profile.schema';
import {ProfilesController} from './profiles.controller';
import {ProfilesService} from './profiles.service';
import {User,UserSchema} from '../auth/user.schema';
import {Consent,ConsentSchema} from '../consents/consent.schema';
@Module({imports:[MongooseModule.forFeature([{name:Profile.name,schema:ProfileSchema},{name:User.name,schema:UserSchema},{name:Consent.name,schema:ConsentSchema}])],controllers:[ProfilesController],providers:[ProfilesService]})
export class ProfilesModule{}

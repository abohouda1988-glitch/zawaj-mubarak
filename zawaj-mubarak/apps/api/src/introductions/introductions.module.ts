import {Module} from '@nestjs/common';
import {MongooseModule} from '@nestjs/mongoose';
import {Profile,ProfileSchema} from '../profiles/profile.schema';
import {User,UserSchema} from '../auth/user.schema';
import {Consent,ConsentSchema} from '../consents/consent.schema';
import {Introduction,IntroductionSchema} from './introduction.schema';
import {Message,MessageSchema} from './message.schema';
import {Block,BlockSchema} from '../safety/block.schema';
import {Block,BlockSchema} from '../safety/block.schema';
import {IntroductionsController} from './introductions.controller';
import {IntroductionsService} from './introductions.service';
@Module({imports:[MongooseModule.forFeature([{name:Profile.name,schema:ProfileSchema},{name:User.name,schema:UserSchema},{name:Consent.name,schema:ConsentSchema},{name:Introduction.name,schema:IntroductionSchema},{name:Message.name,schema:MessageSchema},{name:Block.name,schema:BlockSchema}])],controllers:[IntroductionsController],providers:[IntroductionsService]})
export class IntroductionsModule{}

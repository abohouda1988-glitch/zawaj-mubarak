import {Module} from '@nestjs/common';
import {MongooseModule} from '@nestjs/mongoose';
import {Profile,ProfileSchema} from '../profiles/profile.schema';
import {Introduction,IntroductionSchema} from './introduction.schema';
import {Message,MessageSchema} from './message.schema';
import {IntroductionsController} from './introductions.controller';
import {IntroductionsService} from './introductions.service';
@Module({imports:[MongooseModule.forFeature([{name:Profile.name,schema:ProfileSchema},{name:Introduction.name,schema:IntroductionSchema},{name:Message.name,schema:MessageSchema}])],controllers:[IntroductionsController],providers:[IntroductionsService]})
export class IntroductionsModule{}

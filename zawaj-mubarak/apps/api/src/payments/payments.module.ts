import {Module} from '@nestjs/common';
import {MongooseModule} from '@nestjs/mongoose';
import {Introduction,IntroductionSchema} from '../introductions/introduction.schema';
import {Profile,ProfileSchema} from '../profiles/profile.schema';
import {User,UserSchema} from '../auth/user.schema';
import {Payment,PaymentSchema} from './payment.schema';
import {PaymentsController} from './payments.controller';
import {PaymentsService} from './payments.service';
@Module({imports:[MongooseModule.forFeature([{name:Introduction.name,schema:IntroductionSchema},{name:Profile.name,schema:ProfileSchema},{name:User.name,schema:UserSchema},{name:Payment.name,schema:PaymentSchema}])],controllers:[PaymentsController],providers:[PaymentsService]})
export class PaymentsModule{}

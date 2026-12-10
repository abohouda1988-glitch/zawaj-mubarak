import {Module} from '@nestjs/common';
import {MongooseModule} from '@nestjs/mongoose';
import {Profile,ProfileSchema} from '../profiles/profile.schema';
import {Block,BlockSchema} from './block.schema';
import {SafetyController} from './safety.controller';
import {SafetyService} from './safety.service';
@Module({imports:[MongooseModule.forFeature([{name:Profile.name,schema:ProfileSchema},{name:Block.name,schema:BlockSchema}])],controllers:[SafetyController],providers:[SafetyService],exports:[SafetyService]})
export class SafetyModule{}

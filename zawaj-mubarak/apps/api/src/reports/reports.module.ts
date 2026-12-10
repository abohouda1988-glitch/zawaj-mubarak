import {Module} from '@nestjs/common';
import {MongooseModule} from '@nestjs/mongoose';
import {Profile,ProfileSchema} from '../profiles/profile.schema';
import {Report,ReportSchema} from './report.schema';
import {ReportsController} from './reports.controller';
import {ReportsService} from './reports.service';
@Module({imports:[MongooseModule.forFeature([{name:Profile.name,schema:ProfileSchema},{name:Report.name,schema:ReportSchema}])],controllers:[ReportsController],providers:[ReportsService]})
export class ReportsModule{}

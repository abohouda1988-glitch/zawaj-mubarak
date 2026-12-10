import {BadRequestException,ConflictException,Injectable,UnauthorizedException} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model} from 'mongoose';
import {createHmac,randomBytes,scrypt as scryptCb,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {User,UserDocument} from './user.schema';
const scrypt=promisify(scryptCb);
@Injectable()
export class AuthService{
 constructor(@InjectModel(User.name) private users:Model<UserDocument>){}
 private normalizePhone(input:string){let p=String(input||'').replace(/[\\s()-]/g,'');if(/^01[0125]\\d{8}$/.test(p))p='+2'+p;else if(/^201[0125]\\d{8}$/.test(p))p='+'+p;if(!/^\\+201[0125]\\d{8}$/.test(p))throw new BadRequestException('اكتب رقم موبايل مصري صحيحاً، مثال 01012345678');return p;}
 private sign(payload:Record<string,unknown>){const secret=process.env.JWT_SECRET;if(!secret||secret.length<32)throw new Error('JWT_SECRET must contain at least 32 characters');const enc=(v:unknown)=>Buffer.from(JSON.stringify(v)).toString('base64url');const h=enc({alg:'HS256',typ:'JWT'}),b=enc(payload),d=h+'.'+b;return d+'.'+createHmac('sha256',secret).update(d).digest('base64url');}
 private async passwordHash(password:string){const salt=randomBytes(16);const key=await scrypt(password,salt,64) as Buffer;return salt.toString('hex')+':'+key.toString('hex');}
 private async passwordMatches(password:string,stored:string){const [saltHex,keyHex]=String(stored||'').split(':');if(!saltHex||!keyHex)return false;const expected=Buffer.from(keyHex,'hex');const actual=await scrypt(password,Buffer.from(saltHex,'hex'),expected.length) as Buffer;return actual.length===expected.length&&timingSafeEqual(actual,expected);}
 private issue(user:UserDocument){const token=this.sign({sub:user.id,phone:user.phone,role:user.role,exp:Math.floor(Date.now()/1000)+86400});return{accessToken:token,tokenType:'Bearer',expiresIn:86400,user:{id:user.id,phone:user.phone,age:user.age,role:user.role,accountType:user.accountType}};}
 async register(input:{phone:string;password:string;age:number;accountType:string}){const phone=this.normalizePhone(input.phone);const age=Number(input.age);if(!Number.isInteger(age)||age<18||age>100)throw new BadRequestException('التسجيل متاح للبالغين من 18 سنة فقط');if(!['groom','bride','guardian'].includes(input.accountType))throw new BadRequestException('نوع الحساب غير صحيح');if(typeof input.password!=='string'||input.password.length<10||input.password.length>128)throw new BadRequestException('كلمة المرور يجب ألا تقل عن 10 أحرف');if(await this.users.exists({phone}))throw new ConflictException('رقم الهاتف مسجل بالفعل. لا يمكن إنشاء حساب آخر بنفس الرقم.');const user=await this.users.create({phone,age,accountType:input.accountType,passwordHash:await this.passwordHash(input.password),phoneVerified:false,role:process.env.ADMIN_PHONE&&this.normalizePhone(process.env.ADMIN_PHONE)===phone?'admin':'user',active:true});return this.issue(user);}
 async login(input:{phone:string;password:string}){const phone=this.normalizePhone(input.phone);const user=await this.users.findOne({phone}).select('+passwordHash');if(!user||!user.passwordHash||!(await this.passwordMatches(input.password,user.passwordHash)))throw new UnauthorizedException('رقم الهاتف أو كلمة المرور غير صحيحة');if(!user.active)throw new UnauthorizedException('هذا الحساب موقوف حالياً');return this.issue(user);}
}
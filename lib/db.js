import mongoose from 'mongoose';

const cache=globalThis.__supportlabDb ??= {connection:null,promise:null};
export async function connectDB(){
 if(cache.connection && mongoose.connection.readyState===1)return cache.connection;
 if(!process.env.MONGODB_URI)throw new Error('Database is not configured');
 if(!cache.promise){
  cache.promise=mongoose.connect(process.env.MONGODB_URI,{dbName:process.env.MONGODB_DB||'supportlab',serverSelectionTimeoutMS:6000,connectTimeoutMS:6000,maxPoolSize:10}).then(m=>m).catch(e=>{cache.promise=null;throw e});
 }
 try{
  cache.connection=await cache.promise;
  if(mongoose.connection.readyState!==1){cache.connection=null;cache.promise=null;throw new Error('Database is unavailable')}
  return cache.connection;
 }catch(e){cache.connection=null;cache.promise=null;throw e}
}
const userSchema=new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:60},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true,maxlength:254},
 passwordHash:{type:String,required:true,select:false},
 progress:{type:mongoose.Schema.Types.Mixed,default:()=>({})},
 revision:{type:Number,default:0}
},{timestamps:true});
const sessionSchema=new mongoose.Schema({
 tokenHash:{type:String,required:true,unique:true},
 userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 expiresAt:{type:Date,required:true,index:{expires:0}}
},{timestamps:true});
const rateSchema=new mongoose.Schema({
 _id:{type:String},count:{type:Number,default:0},expiresAt:{type:Date,required:true,index:{expires:0}}
});
export const User=mongoose.models.User||mongoose.model('User',userSchema);
export const Session=mongoose.models.Session||mongoose.model('Session',sessionSchema);
export const RateLimit=mongoose.models.RateLimit||mongoose.model('RateLimit',rateSchema);

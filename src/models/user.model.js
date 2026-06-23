import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
     name:{
          type:String,
          required:[true,'Name is required'],
     },
     email:{
          type:String,
          trim:true,
          unique:[true,'Email is already existed.'],
          required:[true,'Email is required for creating a user.'],
          lowercase:true,
          match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"]
     },
     password:{
          type:String,
          required:[true,'Password is required'],
          minlength:[6,'Password mustbe at least 6 character long'],
          select:false
     },
     systemUser:{
          type:Boolean,
          default:false,
          immutable:true,
          select:false
     }
},{
     timestamps:true
});

userSchema.pre('save', async function(){

     if(!this.isModified('password')){
          return 
     }
     const hash = await bcrypt.hash(this.password,10);

     return 

})
userSchema.methods.comparePassword = async function(password){

     return bcrypt.compare(password,this.password)
}

const userModel = mongoose.model('User',userSchema);
export default userModel;

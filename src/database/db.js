import mongoose from 'mongoose';
import { MONGODB_URL } from '../config/index.js'
const connectToDB=()=>{
     try {
          mongoose.connect(MONGODB_URL).then(console.log("Database Connect Successfully")
          ).catch(err =>{
               console.log("Database failed to connect",err);
               process.exit(1)
               
          })
          
     } catch (error) {
          throw new Error("Failed to connect database",error)
     }
}

export default connectToDB;
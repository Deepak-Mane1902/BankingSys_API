import  userModel from '../models/user.model.js'
import jwt from 'jsonwebtoken'
import {JWT_TOKEN_SECRET} from '../config/index.js'
import bcrypt from 'bcryptjs';
import emailService from '../services/email.service.js'
import tokenBlackListModel from '../models/blacklist.model.js'


async function userRegisterController (req,res){
     const {name,email,password,systemUser} = req.body;

     const isExisted = await userModel.findOne({
          email:email
     })
     if(isExisted){
          return res.status(422).json({
               message:'user already exists with email',
               status:'failed'
          })
     }

     if (!password || password.length < 6) {
          return res.status(400).json({
          message: "Password must be at least 6 characters long"
          });
          }
     const hashedPassword = await bcrypt.hash(password,10)
     
     const user = await userModel.create({
          name,
          email,
          password:hashedPassword,
          systemUser: systemUser || false
     })
     const token = jwt.sign({userId:user._id},JWT_TOKEN_SECRET,{expiresIn:'1d'})

     res.cookie('token',token);
     res.status(201).json({
          user:{
               _id:user._id,
               email:user.email,
               name:user.name
          },token
     })
     
     await emailService.sendRegistrationEmail(user.email,user.name);
}

async function userLogin(req,res){
     const {email,password} =req.body;

     const user = await userModel.findOne({email}).select('+password');
     if(!user){
          return res.status(401).json({
               message:"Email or Password is invalid"
          })
     }
     const isValidPassword = await user.comparePassword(password)

     if(!isValidPassword){
          return res.status(401).json({
               message:'Email or Password is Invalid'
          })
     }
     const token = jwt.sign({userId:user._id},JWT_TOKEN_SECRET,{expiresIn:'1d'})

     res.status(200).json({
          user:{
               _id:user._id,
               name:user.name,
               email:user.email,
          },
          token
     })
}

async function userLogout(req,res){

     const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

     if(!token){
          return res.status(400).json({
               message:"Token not found"
               // message:"User logged out successfully"
          })
     }

     res.cookie('token',"");
     await tokenBlackListModel.create({
          token:token
     })
     res.status(200).json({
          message:"User logged out successfully"
     })

}

export default {
     userRegisterController,
     userLogin,
     userLogout
}
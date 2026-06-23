import userModel from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import {JWT_TOKEN_SECRET} from '../config/index.js'
import tokenBlackListModel from '../models/blacklist.model.js'

async function authMiddleware(req,res,next){
     const token = req.cookies.token || req.headers.authorization?.split(" ")[1];

     if(!token){
          return res.status(401).json({
               message:'Unauthorized access, token is missing'
          })
     }

     const isBlacklisted = await tokenBlackListModel.findOne({token})

     if(isBlacklisted){
          return res.status(401).json({
               message:"Unauthorized access, token is invalid"
          })
     }

     try {

          const decoded = jwt.verify(token,JWT_TOKEN_SECRET);

          const user = await userModel.findById(decoded.userId).select('-password');
          
          req.user = user;
          return next();

          

     } catch (error) {
          return res.status(401).json({
               message:'Unauthorized access, token is invalid'
          })
     }

}
async function authSystemUserMiddleware(req,res,next){
     const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
     if(!token){
          return res.status(401).json({
               message:'Unauthorized access, token is missing'
          })
     }

          const isBlacklisted = await tokenBlackListModel.findOne({token})

     if(isBlacklisted){
          return res.status(401).json({
               message:"Unauthorized access, token is invalid"
          })
     }
     
     try {

          const decoded = jwt.verify(token,JWT_TOKEN_SECRET);

          const user = await userModel.findById(decoded.userId).select('+systemUser');
          if(!user.systemUser){
               return res.status(403).json({
                    message:'Forbidden access, not a system user.'
               })
          }
          req.user = user;
          return next();
          

     } catch (error) {
          return res.status(401).json({
               message:'Unauthorized access, token is invalid'
          })
     }
}
export default {
     authMiddleware,
     authSystemUserMiddleware
}

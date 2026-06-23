import accountModel from '../models/account.model.js';

async function accountController(req,res){

     const user = req.user;
     const account = await accountModel.create({
          user:user._id
     })
     
     res.status(201).json({
          account
     })

}

async function getUserAccountsController(req,res){
     const accounts = await accountModel.find({user:req.user._id});
     res.status(200).json({
          accounts
     })
}

// async function getAccountBalanceController(req,res){

//      const {accountId} = req.params;

//      const account = await accountModel.findOne({
//           _id:accountId,
//           user:req.user._id
//      })
//      if(!account){
//           return res.status(401).json({
//                message:'Account not found'
//           })
//      }

//      const balance = await account.getBalance();
//      res.status(200).json({
//           accountId:account._id,
//           balance:balance
//      })

// }

async function getAccountBalanceController(req,res){

     const { accountId } = req.params;

     console.log("Account ID:", accountId);
     console.log("Logged User:", req.user);

     const account = await accountModel.findOne({
          _id: accountId

     });

     console.log("Found Account:", account);

     if(!account){
          return res.status(404).json({
               message:'Account not found'
          });
     }

     const balance = await account.getBalance();

     return res.status(200).json({
          accountId: account._id,
          balance
     });
}

export default {
     accountController,
     getUserAccountsController,
     getAccountBalanceController
}
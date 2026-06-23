import  express from 'express'
import authMiddleware from '../middlewares/auth.middleware.js'
import accountController from '../controllers/account.controller.js'


const router = express.Router();


router.post('/',authMiddleware.authMiddleware,accountController.accountController)

router.get('/',authMiddleware.authMiddleware, accountController.getUserAccountsController)

// Get - /api/accounts/balance/:accountId

router.get('/balance/:accountId',authMiddleware.authMiddleware, accountController.getAccountBalanceController)

export default router;
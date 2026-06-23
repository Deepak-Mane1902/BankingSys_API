import transactionModel from '../models/transaction.model.js';
import accountModel from '../models/account.model.js';
import ledgerModel from '../models/ledger.model.js';
import emailService from '../services/email.service.js';

async function createTransaction(req, res) {
  try {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
      return res.status(400).json({
        message: 'FromAccount, toAccount, amount and idempotencyKey are required',
      });
    }

    const fromUserAccount = await accountModel.findById(fromAccount);
    const toUserAccount = await accountModel.findById(toAccount);

    if (!fromUserAccount || !toUserAccount) {
      return res.status(400).json({
        message: 'Invalid fromAccount or toAccount',
      });
    }

    const existingTransaction = await transactionModel.findOne({
      idempotencyKey,
    });

    if (existingTransaction) {
      return res.status(200).json({
        message: 'Transaction already processed',
        transaction: existingTransaction,
      });
    }

    if (
      fromUserAccount.status !== 'ACTIVE' ||
      toUserAccount.status !== 'ACTIVE'
    ) {
      return res.status(400).json({
        message: 'Both accounts must be ACTIVE',
      });
    }

    const balance = await fromUserAccount.getBalance();

    if (balance < amount) {
      return res.status(400).json({
        message: `Insufficient balance. Current balance: ${balance}`,
      });
    }

    const transaction = new transactionModel({
      fromAccount,
      toAccount,
      amount,
      idempotencyKey,
      status: 'PENDING',
    });

    await transaction.save();

    await ledgerModel.create({
      account: fromAccount,
      amount,
      transaction: transaction._id,
      type: 'DEBIT',
    });

    await ledgerModel.create({
      account: toAccount,
      amount,
      transaction: transaction._id,
      type: 'CREDIT',
    });

    transaction.status = 'COMPLETED';
    await transaction.save();

    const { email, name } = req.user;

    await emailService.sendTransactionEmail(
      email,
      name,
      amount,
      toAccount
    );

    return res.status(201).json({
      message: 'Transaction completed successfully',
      transaction,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: error.message,
    });
  }
}

async function createInitialFundsTransaction(req, res) {
  try {
    const { toAccount, amount, idempotencyKey } = req.body;

    if (!toAccount || !amount || !idempotencyKey) {
      return res.status(400).json({
        message: 'toAccount, amount and idempotencyKey are required',
      });
    }

    const toUserAccount = await accountModel.findById(toAccount);

    if (!toUserAccount) {
      return res.status(400).json({
        message: 'Invalid toAccount',
      });
    }

    const fromUserAccount = await accountModel.findOne({
      user: req.user._id,
    });

    if (!fromUserAccount) {
      return res.status(400).json({
        message: 'System user account not found',
      });
    }

    const transaction = new transactionModel({
      fromAccount: fromUserAccount._id,
      toAccount,
      amount,
      idempotencyKey,
      status: 'PENDING',
    });

    await transaction.save();

    await ledgerModel.create({
      account: fromUserAccount._id,
      amount,
      transaction: transaction._id,
      type: 'DEBIT',
    });

    await ledgerModel.create({
      account: toAccount,
      amount,
      transaction: transaction._id,
      type: 'CREDIT',
    });

    transaction.status = 'COMPLETED';
    await transaction.save();

    return res.status(201).json({
      message: 'Initial funds transaction completed successfully',
      transaction,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: error.message,
    });
  }
}

export default {
  createTransaction,
  createInitialFundsTransaction,
};
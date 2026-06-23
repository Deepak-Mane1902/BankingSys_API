import express from 'express'
import authRouter from './routes/auth.route.js'
import cookieParser  from 'cookie-parser'
import accountRouter from './routes/account.route.js'
import transactionRouter from './routes/transaction.route.js'
const app = express();

// pre boiler express
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());



app.get('/',(req,res)=>{
     res.send("Banking system is up and running");
})

// Routes
app.use('/api/auth',authRouter);
app.use('/api/account',accountRouter);
app.use('/api/transaction',transactionRouter);

export default app;
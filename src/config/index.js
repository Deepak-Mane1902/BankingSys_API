import dotenv from 'dotenv'
dotenv.config();

export const {
     PORT,
     MONGODB_URL,
     JWT_TOKEN_SECRET
} = process.env
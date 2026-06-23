import { PORT } from './src/config/index.js  ';
import app from './src/app.js'
import database from './src/database/db.js'



database();
app.listen(PORT,()=>{
     console.log("Server is connected",PORT);
});
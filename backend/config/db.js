const mongoose=require("mongoose");

const connectDB=async()=>{
    try{
        const connection=await mongoose.connect(process.env.MONGO_URI);
        console.log('App ${MONGO_URI} se connect ho gya hai!!');
    }
    catch(err){
        console.error("MongoDb Connection Failed -->",err.message)
        process.exit(1);
    }
}

module.exports=connectDB;
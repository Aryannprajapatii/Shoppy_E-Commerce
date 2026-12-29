const mongoose=require("mongoose");

const userSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        required:true,
        unique:true,
    },
    password:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        enum:["user","admin"],
        default:"user",
    },
    // session:{
    //         type:moongoose.Schema.Types.ObjectId,
    //         ref:"session",
    //         required:true
    //     },
})

const User=mongoose.model("User",userSchema);
module.exports=User;
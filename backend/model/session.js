const moongoose=require("mongoose");

const sessionSchema=new moongoose.Schema({
    user:{
        type:moongoose.Schema.Types.ObjectId,
        ref:"user",
        required:true
    },
    refreshTokenHash:{
        type:String,
        required:true
    },
    ip:{
        type:String,
        required:true,
    },
    userAgent:{
        type:String,
        required:true,
    },
    revokes:{
        type:Boolean,
        default:false,
    }
},{
    timestamps:true,    
})

const Session=moongoose.model("Session",sessionSchema);

module.exports= Session;
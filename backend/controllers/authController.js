const User=require("../model/user.js");

 const registerUser=async(req,res)=>{
    const {name ,email, password}=req.body;
    try{
        const existUser=await User.findOne({email});
        if(existUser){
            return res.status(400).json({message:"user already register hai!!"});
        }
        const newUser=new User({name,email,password});
        await newUser.save();
        res.status(200).json({message:"User Register Ho gya succesgully!!"});
    }
    catch(err){
        res.status(500).json({message:"server error"});
    }

}
// export const loginUser=()=>{
    
// }

//   logoutUser=()=>{
    
// }

module.exports={registerUser};

 
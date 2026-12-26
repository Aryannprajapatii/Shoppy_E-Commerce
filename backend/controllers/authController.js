const User=require("../model/user.js");
const bcrypt=require("bcryptjs");

 const registerUser=async(req,res)=>{
    const {name ,email, password}=req.body;
    try{
        const existUser=await User.findOne({email});
        if(existUser){
            return res.status(400).json({message:"user already register hai!!"});
        }
         
        //  hash password
        const salt=await bcrypt.genSalt(10);//making salt
        const hashPassword= await bcrypt.hash(password,salt);
        const newUser=await User.create({name,email,password:hashPassword });

        res.status(200).json({message:"User Register Ho gya succesgully!!"});
    }
    catch(err){
        res.status(500).json({message:"server error"});
    }

}
 const loginUser=async(req,res)=>{
    const {email, password}=req.body;
     
    try{
        const existUser=await User.findOne({email});
         if(existUser){
            const isMatch=await bcrypt.compare(password,existUser.password);
            if(isMatch){
                return res.status(200).json({message:`Welcome again ${existUser.name} to Shoppy`});
            }else{
                return res.status(401).json({message:"password is incorrect"});
            }
        }else{
            return res.status(404).json({message:`User Not Found with this mail: ${email}`});
        }
    }
    catch(err){
        res.status(500).json({message:"database se connection nhi ho pa rha hai!!"});
    }
}

// Jab tum bcrypt.compare(enteredPassword, storedHash) chalate ho,
//  to wo storedHash mein se purani salt nikaalta hai,
//  enteredPassword ko usi salt se hash karta hai,
//  aur dono ko compare karta hai.

// await ke bina bcrypt.compare(...) ek Promise object return karta hai.

// JavaScript mein har Promise truthy hota hai—chahe password galat hi kyun na ho.

// Isliye if (bcrypt.compare(...)) hamesha true chalega aur wrong password pe bhi 200 Welcome bhej dega.


//   logoutUser=()=>{
    
// }

module.exports={registerUser,loginUser};

 
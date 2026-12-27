const User = require("../model/user.js");
const bcrypt = require("bcryptjs");

const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const existUser = await User.findOne({ email });
        if (existUser) {
            return res.status(400).json({ message: "user already register hai!!" });
        }

        //  hash password
        const salt = await bcrypt.genSalt(10);//making salt
        const hashPassword = await bcrypt.hash(password, salt);
        const newUser = await User.create({ name, email, password: hashPassword });

        res.status(200).json({ message: "User Register Ho gya succesgully!!" });
    }
    catch (err) {
        res.status(500).json({ message: "server error" });
    }

}
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const existUser = await User.findOne({email });
        if (existUser) {
            const isMatch = await bcrypt.compare(password, existUser.password);
            if (isMatch) {
                return res.status(200).json({ message: `Welcome again ${existUser.name} to Shoppy` });
            } else {
                return res.status(401).json({ message: "password is incorrect" });
            }
        } else {
            return res.status(404).json({ message: `User Not Found with this mail: ${email}` });
        }
    }
    catch (err) {
        res.status(500).json({ message: "database se connection nhi ho pa rha hai!!" });
    }
}

// update there name or password
const updateUser = async (req, res) => {
    const { email, password, newName, newPassword } = req.body;
    try {
        const existUser = await User.findOne({ email });
        if (existUser) {
            const isMatch = await bcrypt.compare(password, existUser.password);
            if (isMatch) {
                const updates = {};
                if (newName) {
                    updates.name = newName;

                }

                if (newPassword) {
                    const salt = await bcrypt.genSalt(10);
                    const newHashPassword = await bcrypt.hash(newPassword, salt);
                    updates.password = newHashPassword;

                }

                // Agar user ne newName aur newPassword dono nahi bheje,
                //  to updates {} rahega. User.updateOne({ email }, { $set: {} })
                //  technically crash nahi karega,
                //  lekin user ko "User detail update succesfully!" mil jayega jabki kuch bhi update nahi hua.
                //  Isliye Object.keys(updates).length === 0 pe 400 return karna better hai.
                if (Object.keys(updates).length === 0) {
                    return res.status(400).json({ message: "Update karne ke liye koi data nhi hai" });
                }
                await User.updateOne({ email }, { $set: updates });
                return res.status(200).json({ message: "User detail update succesfully!" });
            } else {
                return res.status(401).json({ message: "password is incorrect" });
            }
        } else {
            return res.status(404).json({ message: `User Not Found with this mail: ${email}` });
        }
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "database se connection nhi ho pa rha hai!!" });
    }

}


const getUser=async(req,res)=>{
    const {email,password}=req.body;
    try{
        const existUser=await User.findOne({email});
        if(existUser){
            const isMatch=await bcrypt.compare(password,existUser.password);
            if(isMatch){
                return res.status(200).json({
                    message:"User data fetch Succesfully",
                    id:existUser._id,
                    name:existUser.name,
                    role:existUser.role,
                    email:existUser.email
                })
            }else{
                return res.status(500).json({message:"password is incorrect"});
            }
        }else{
            return res.status(404).json({message:"user not exist with this email"});
        }
    }catch(err){
        console.log(err);
        res.status(500).json({message:"data not fecth"});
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

module.exports = { registerUser, loginUser, updateUser, getUser};


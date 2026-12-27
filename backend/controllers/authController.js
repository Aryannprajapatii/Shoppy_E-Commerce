const User = require("../model/user.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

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

        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )
        res.status(201).json({
            message: "User Register Ho gya succesgully!!",
            id: newUser._id,
            name: newUser.name,
            role: newUser.role,
            email: newUser.email,
            token: token
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({ message: "server error" });
    }

}
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const existUser = await User.findOne({ email });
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
    const token = req.headers.authorization?.split(" ")[1];
    const { oldPassword, newPassword, newName, newEmail } = req.body;
    let decode;

    try {
        decode = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        console.log("JWT Error:" + err);
        return res.status(401).json({ message: "invalid or expired token" });
    }

    try {
        const user = await User.findById(decode.id);
        if (!user) {
            return res.status(404).json({ message: "User not found in database" });
        }
        const updates = {};
        if (newName) {
            updates.name = newName;
        }

        if (newEmail) {
            updates.email = newEmail;
        }

        if (newPassword) {
            if (!oldPassword) {
                return res.status(400).josn({ message: "oldPassword is require to change update Password!" });
            }
            const isMatch = await bcrypt.compare(oldPassword, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: "your previous password not math with oldPassword.!" })
            }
            const salt = await bcrypt.genSalt(10);
            const newHashPassword = await bcrypt.hash(newPassword, salt);
            updates.password = newHashPassword;
        }
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "Update karne ke liye koi data nhi hai" });
        }

        const updatedUser = await User.findByIdAndUpdate(
            user._id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            message: "User detail update succesfully!",
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                role: updatedUser.role,
                email: updatedUser.email,
            },
        });
    } catch (err) {
        console.error("Update error:", err);
        return res.status(500).json({ message: "database se connection nhi ho pa rha hai!!" });
    }
}


// const updateUser = async (req, res) => {
//     const { email, password, newName, newPassword } = req.body;
//     try {
//         const existUser = await User.findOne({ email });
//         if (existUser) {
//             const isMatch = await bcrypt.compare(password, existUser.password);
//             if (isMatch) {
//                 const updates = {};
//                 if (newName) {
//                     updates.name = newName;

//                 }

//                 if (newPassword) {
//                     const salt = await bcrypt.genSalt(10);
//                     const newHashPassword = await bcrypt.hash(newPassword, salt);
//                     updates.password = newHashPassword;

//                 }
//                 if (Object.keys(updates).length === 0) {
//                     return res.status(400).json({ message: "Update karne ke liye koi data nhi hai" });
//                 }
//                 await User.updateOne({ email }, { $set: updates });
//                 return res.status(200).json({ message: "User detail update succesfully!" });
//             } else {
//                 return res.status(401).json({ message: "password is incorrect" });
//             }
//         } else {
//             return res.status(404).json({ message: `User Not Found with this mail: ${email}` });
//         }
//     } catch (err) {
//         console.log(err);
//         res.status(500).json({ message: "database se connection nhi ho pa rha hai!!" });
//     }
// }


const getUser = async (req, res) => {
    const token = req.headers.authorization?.split(" ")[1];
    let decode;
    try {
        decode = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        console.log("JWT Error:" + err);
        return res.status(401).json({ message: "invalid or expired token" });
    }
    try {
            const user = await User.findById(decode.id);

            // Agar user DB se delete ho chuka hai ya token mein galat ID hai,
            //  to user null hoga.
            if (!user) {
                return res.status(404).json({ message: "User not found in database" });
            }  
            return res.status(200).json({
                    message: "User data fetch Succesfully",
                    user: {
                        id: user._id,
                        name: user.name,
                        role: user.role,
                        email: user.email
                    }
                })
         
    } catch (err) {
        console.log(err);
        return res.status(401).json({ message: " DATABASE issue" });
    }
}


// const getUser = async (req, res) => {
// const {email,password}=req.body;
// try{
//     const existUser=await User.findOne({email});
//     if(existUser){
//         const isMatch=await bcrypt.compare(password,existUser.password);
//         if(isMatch){
//             return res.status(200).json({
//                 message:"User data fetch Succesfully",
//                 id:existUser._id,
//                 name:existUser.name,
//                 role:existUser.role,
//                 email:existUser.email
//             })
//         }else{
//             return res.status(500).json({message:"password is incorrect"});
//         }
//     }else{
//         return res.status(404).json({message:"user not exist with this email"});
//     }
// }catch(err){
//     console.log(err);
//     res.status(500).json({message:"data not fecth"});
// }

// }

module.exports = { registerUser, loginUser, updateUser, getUser };


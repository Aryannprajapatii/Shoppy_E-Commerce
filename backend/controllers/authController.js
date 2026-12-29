 const User = require("../model/user.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Session=require("../model/session.js");
const crypto=require("crypto");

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

        // const token = jwt.sign(
        //     { id: newUser._id },
        //     process.env.JWT_SECRET,
        //     { expiresIn: "1d" }
        // )

         
        const refreshToken = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        // const refreshTokenHash=await bcrypt.hash(refreshToken,salt);
        const refreshTokenHash= await crypto.createHash("sha256").update(refreshToken).digest("hex");

        const session=await Session.create({
            user:newUser._id,
            refreshTokenHash,
            ip:req.ip,
            userAgent:req.headers["user-agent"]
        })

        const accessToken = jwt.sign(
            { 
                id: newUser._id ,
                sessionId:session._id
            },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        )

        res.cookie("refreshToken", refreshToken,{
            httpOnly:true,//client side js kabhi bhi cookie ka data read nhi kar pati
            secure:true,
            sameSite:"strict",
            maxAge:7*24*60*60*1000
        })

         

        res.status(201).json({
            message: "User Register Ho gya succesgully!!",
            id: newUser._id,
            name: newUser.name,
            role: newUser.role,
            email: newUser.email,
            accessToken: accessToken//store in memory isliye res ki body mein bhejna imp hai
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
        if (!existUser) {
            return res.status(404).json({ message: `User Not Found with this mail: ${email}` });
        }
        const isMatch = await bcrypt.compare(password, existUser.password);
        if (!isMatch) {
            return res.status(401).json({ message: "password is incorrect" });
        }

        // const token = jwt.sign(
        //     { id: existUser._id },
        //     process.env.JWT_SECRET,
        //     { expiresIn: "1d" }
        // )

        const refreshToken = jwt.sign(
            { id: existUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )
        // const salt = await bcrypt.genSalt(10);
        // const refreshTokenHash=await bcrypt.hash(refreshToken,salt);

        const refreshTokenHash= await crypto.createHash("sha256").update(refreshToken).digest("hex");


        const session=await Session.create({
            user:existUser._id,
            refreshTokenHash,
            ip:req.ip,
            userAgent:req.headers["user-agent"]
        })
        
        const accessToken = jwt.sign(
            { 
                id: existUser._id ,
                sessionId:session._id
            },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        )
        res.cookie("refreshToken", refreshToken,{
            httpOnly:true,//client side js kabhi bhi cookie ka data read nhi kar pati
            secure:true,
            sameSite:"strict",
            maxAge:7*24*60*60*1000
        })

        return res.status(201).json({
            message: `Welcome again ${existUser.name} to Shoppy`,
            user: {
                id: existUser._id,
                name: existUser.name,
                role: existUser.role,
                email: existUser.email,
            },
            accessToken: accessToken
        });

    }
    catch (err) {
        console.log(err);
        res.status(500).json({ message: "database se connection nhi ho pa rha hai!!" });
    }
}

const logoutUser=async (req,res)=>{
    const refreshToken=req.cookies.refreshToken;
 
    if(!refreshToken){
        return res.status(400).json({message:"refresh token not found"});
    }

    const refreshTokenHash= await crypto.createHash("sha256").update(refreshToken).digest("hex");
 
    const session=await Session.findOne({
        refreshTokenHash,
        revokes:false,
    })

    if(!session){
        return res.status(400).json({message:"Invalid refresh token"})
    }

    session.revokes=true;
    await session.save();

    res.clearCookie("refreshToken");

     res.status(200).json({message:"logout ho gya!!"});

}

// const logoutUser = async (req, res) => {
//   try {
//     const token = req.cookies?.refreshToken;
//     if (token) {
//       const decoded = jwt.decode(token);
//       if (decoded?.sessionId) {
//         await Session.findByIdAndUpdate(decoded.sessionId, { revoked: true });
//       }
//     }

//     res.clearCookie("refreshToken", {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "strict",
//     });

//     return res.status(200).json({ message: "Logged out successfully" });
//   } catch (err) {
//     return res.status(500).json({ message: "Logout failed" });
//   }
// };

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


// agar access token axpire ho jaye to new access token ke liye
const refreshToken=async(req,res)=>{
    const refreshToken=req.cookies.refreshToken;
    if(!refreshToken){
        res.status(401).json({message:"refresh token not found"});
    }
    const decode=jwt.verify(refreshToken,process.env.JWT_SECRET);

    const refreshTokenHash=crypto.createHash("sha256").update(refreshToken).digest("hex");

    const session=await Session.findOne({
        refreshTokenHash,
        revokes:false
    })

    if(!session){
        return res.status(401).json({message:"invalid refresh token can not genrate new access token"});
    }
    const accessToken = jwt.sign(
            { id: decode._id },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        )
    
    const newRefreshToken = jwt.sign(
            { id: decode._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

    // update refresh token in session model

    newRefreshTokenHash= crypto.createHash("sha256").update(newRefreshToken).digest("hex");
    session.refreshTokenHash=newRefreshTokenHash;
    await session.save();

        res.cookie("refreshToken", newRefreshToken,{
            httpOnly:true,//client side js kabhi bhi cookie ka data read nhi kar pati
            secure:true,
            sameSite:"strict",
            maxAge:7*24*60*60*1000
        })
    return res.status(200).json({
        message:"Access token refresh/ genrate succesfully!",
        accessToken:accessToken
    });
}

//  const logoutUser = async (req, res) => {
// //   const cookieOptions = {
// //     httpOnly: true,
// //     secure: process.env.NODE_ENV === "production",
// //     sameSite: "strict",
// //   };

//   try {
//     const refreshToken = req.cookies?.refreshToken;
//     if (!refreshToken) {
//       res.clearCookie("refreshToken", cookieOptions);
//       return res.status(200).json({ message: "Already logged out" });
//     }

//     let decoded;
//     try {
//       decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
//     } catch {
//       res.clearCookie("refreshToken", cookieOptions);
//       return res.status(200).json({ message: "Logged out (token expired)" });
//     }

//     const activeSessions = await Session.find({
//       user: decoded.id,
//       revoked: false,
//     });

//     let matchedSession = null;
//     for (const session of activeSessions) {
//       if (await bcrypt.compare(refreshToken, session.refreshTokenHash)) {
//         matchedSession = session;
//         break;
//       }
//     }

//     if (matchedSession) {
//       matchedSession.revoked = true;
//       await matchedSession.save();

//       await User.findByIdAndUpdate(decoded.id, {
//         $pull: { sessions: matchedSession._id },
//       });
//     }

//     res.clearCookie("refreshToken", cookieOptions);
//     return res.status(200).json({ message: "Logged out from this device" });
//   } catch (err) {
//     console.error("Logout error:", err);
//     return res.status(500).json({ message: "server error" });
//   }
// };

module.exports = { registerUser, loginUser, updateUser, getUser,refreshToken, logoutUser };  
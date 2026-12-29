const express=require("express");
const router=express.Router();
const {registerUser,loginUser,updateUser, getUser, refreshToken, logoutUser}=require("../controllers/authController.js");


router.post("/register",registerUser);
router.post("/login",loginUser);
router.patch("/update",updateUser);

router.get("/details",getUser);
router.get("/refresh-token",refreshToken);
router.get("/logout",logoutUser);
 module.exports=router;
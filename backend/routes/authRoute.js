const express=require("express");
const router=express.Router();
const {registerUser,loginUser,updateUser}=require("../controllers/authController.js");


router.post("/register",registerUser);
router.post("/login",loginUser);
router.post("/update",updateUser);
// router.post("/user",logoutUser);
module.exports=router;
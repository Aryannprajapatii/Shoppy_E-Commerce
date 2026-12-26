const express=require("express");
const router=express.Router();
const {registerUser}=require("../controllers/authController.js");


router.post("/register",registerUser);
// router.post("/login",loginUser);
// router.post("/user",logoutUser);
module.exports=router;
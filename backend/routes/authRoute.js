const express=require("express");
const router=express.Router();
const {registerUser,loginUser,updateUser, getUser}=require("../controllers/authController.js");


router.post("/register",registerUser);
router.post("/login",loginUser);
router.patch("/update",updateUser);
router.get("/details",getUser);
// router.post("/user",logoutUser);
module.exports=router;
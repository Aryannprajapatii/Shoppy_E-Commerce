const express=require("express");
const router=express.Router();
const {registerUser,loginUser,updateUser, getUser, refreshToken}=require("../controllers/authController.js");


router.post("/register",registerUser);
router.post("/login",loginUser);
router.patch("/update",updateUser);
router.get("/details",getUser);

router.get("/refresh-token",refreshToken);
// router.post("/user",logoutUser);
module.exports=router;
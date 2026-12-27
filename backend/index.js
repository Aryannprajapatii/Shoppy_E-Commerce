const dotenv=require("dotenv");
dotenv.config();

const express=require("express");
const cors=require("cors");
const connectDB=require("./config/db.js");
const userRoute=require("./routes/authRoute.js");
const cookieParser=require("cookie-parser");

const app=express();
app.use(cors());
app.use(express.json());
app.use(cookieParser());
const PORT=process.env.PORT || 3000;
connectDB();

app.get("/",(req,res)=>{
    res.json({msg:`This is test using postman
        today is merry crismas` });
});

app.use("/api/auth",userRoute);

app.listen(PORT,()=>{
    console.log(`Server is running on ${PORT}`);
})
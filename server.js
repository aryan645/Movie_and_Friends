const express= require("express");
const app= express();
app.get("/health", (req, res)=>{
    res.json({status: "Ok"});
})
app.listen(3000, ()=>{
    console.log("server running on port 3000");
})
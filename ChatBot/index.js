import express from 'express'
import dotenv from 'dotenv'
dotenv.config();

import {ChatGoogleGenerativeAI} from '@langchain/google-genai'
const app = express();

app.use(express.json());

const port  = process.env.PORT || 5000

const llm = new ChatGoogleGenerativeAI({
    model:"gemini-3.5-flash",
    temperature:0.5
})

app.post("/ai",async(req,res)=>{
    const {input} = req.body;
    // const response = await llm.invoke(input); method 1
    const response = await llm.invoke([
        {
            role:"system",
            content:"You are my personal ai tutor who helps me to learn AI Engg. from scratch"
        },
        {
            role:"human",
            content:input
        }
    ])
    return res.status(200).json({
        "ai response":response.content
    })
})




app.listen(port,()=>{
    console.log(`Server is running on port ${port}`)
})
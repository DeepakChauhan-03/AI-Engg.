import express from 'express'
import dotenv from 'dotenv'
dotenv.config();
import {GoogleGenAI} from '@google/genai'

const app = express();

const port = process.env.PORT || 5000;

const ai = new GoogleGenAI({
    apiKey:process.env.GEMINI_API_KEY
})

// stream response
const main = async ()=>{
    const response = await ai.models.generateContentStream({
        model:"gemini-2.5-flash",
        contents:"Hello what is react js?"
    })
  for await (const chunk of response) {
  console.log(chunk.text);
}
}






app.listen(port,()=>{
   console.log(`Server is running on port ${port}`)
})
import express from 'express';
import {router} from './src/routes/main'
const app = express();
app.use(express.json());
app.use('/api',router);
// app.post('/conversation',(req,res)=>{
//     //get the query from the user. 
//     //make sure user has the credit to use the website. 
//     //check if any similar search has been made. and available in db. 
//     //else use websearch for getting relevant soruces.
//     //do context engineering with response of web search. 
//     //hit the llm and stream back the response. 
//     //also stream back the suggestions. 
// });


app.listen(3006,() =>{
    console.log("app is running on port number 3006");
})
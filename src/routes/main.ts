import express from 'express';
import { tvly } from '../utils/websearch';
import {client } from '../utils/openai';
import { promptTemplate, systemprompt } from '../utils/prompts';
import z from 'zod';
import { zodTextFormat } from 'openai/helpers/zod.mjs';

const router = express.Router();

const zodformat = z.object({
    followups: z.array(z.string()),
    answer: z.string()
});

router.post('/conversation', async (req,res) =>{
    const {query} = req.body;

    const response = await tvly.search(query,{
        searchDepth:"ultra-fast"
    });
    const sources  = response.results;
    const prompt = promptTemplate.replace("{{sources}}", JSON.stringify(response.results)).replace("{{query}}", query);
    const chatResponse = await client.responses.create({
        model:'gpt-5.5',
        input:[
            {
                role: "system",
                content: systemprompt
            },
            {
                role: "user",
                content: prompt
            }
        ],
        text:{
            format:zodTextFormat(zodformat, "response_schema")
        }
    });
})
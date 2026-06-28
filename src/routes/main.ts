import express from 'express';
import { tvly } from '../utils/websearch';
import {client } from '../utils/openai';
import { promptTemplate, systemprompt } from '../utils/prompts';
import z from 'zod';
import { zodTextFormat } from 'openai/helpers/zod.mjs';

export const router = express.Router();



router.post('/conversation', async (req,res) =>{
    const {query} = req.body;
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const response = await tvly.search(query,{
        searchDepth:"ultra-fast"
    });
    const sources  = response.results;
    const prompt = promptTemplate.replace("{{sources}}", JSON.stringify(response.results)).replace("{{query}}", query);
    const stream = await client.responses.create({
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
        stream :true
    });
    //stream the response 
    for await (const event of stream) {
        if (event.type === "response.output_text.delta") {
            res.write(
                `event: text\ndata: ${JSON.stringify(event.delta)}\n\n`
            );
        }
    }

    res.write(
        `event: sources\ndata: ${JSON.stringify(sources)}\n\n`
    );

    res.write("event: end\ndata: done\n\n");

    res.end();
})
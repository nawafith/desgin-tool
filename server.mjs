import express from 'express';
import multer from 'multer';
import OpenAI from 'openai';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const app=express(), upload=multer({storage:multer.memoryStorage(),limits:{fileSize:12*1024*1024}});
const root=path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({limit:'20mb'})); app.use(express.static(path.join(root,'outputs')));
const apiKey=process.env.OPENAI_API_KEY?.trim();
const validKey=apiKey && /^sk-[A-Za-z0-9_-]+$/.test(apiKey);
const client=validKey?new OpenAI({apiKey}):null;
const keyError=!apiKey?'لم يتم ضبط OPENAI_API_KEY.':!validKey?'قيمة OPENAI_API_KEY غير صحيحة. استخدم مفتاح OpenAI الحقيقي الذي يبدأ بـ sk- ولا تضع النص الإرشادي العربي.':null;
app.post('/api/analyze',async(req,res)=>{try{if(!client)return res.status(503).json({error:keyError});const {image}=req.body;if(!image)return res.status(400).json({error:'الصورة مطلوبة'});const r=await client.responses.create({model:'gpt-5',input:[{role:'user',content:[{type:'input_text',text:'حلل هذا التصميم. أعد JSON فقط بالشكل {"texts":[{"label":"...","value":"...","x":0,"y":0,"w":0,"h":0}],"objects":[{"label":"...","x":0,"y":0,"w":0,"h":0}]}، واجعل الإحداثيات والنسب بين 0 و1 بالنسبة لأبعاد الصورة. اكتشف النصوص القابلة للتحرير والكائنات الرئيسية.'},{type:'input_image',image_url:image,detail:'high'}]}]});const raw=r.output_text.replace(/```json|```/g,'').trim();res.json(JSON.parse(raw))}catch(e){res.status(500).json({error:e.message})}});
app.post('/api/inpaint',upload.fields([{name:'image',maxCount:1},{name:'mask',maxCount:1}]),async(req,res)=>{try{if(!client)return res.status(503).json({error:keyError});const image=req.files?.image?.[0],mask=req.files?.mask?.[0];if(!image||!mask)return res.status(400).json({error:'الصورة والقناع مطلوبان'});const r=await client.images.edit({model:'gpt-image-1',image:new File([image.buffer],image.originalname,{type:image.mimetype}),mask:new File([mask.buffer],'mask.png',{type:'image/png'}),prompt:'Remove the masked object or text and reconstruct the background naturally. Preserve all unmasked content exactly.',size:'auto'});res.json({image:`data:image/png;base64,${r.data[0].b64_json}`})}catch(e){res.status(500).json({error:e.message})}});
app.listen(process.env.PORT||3000,()=>console.log('Smart design editor: http://localhost:3000'));

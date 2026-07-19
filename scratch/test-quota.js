import dotenv from 'dotenv';
dotenv.config({ path: '.env.local', override: true });

import { GoogleGenAI } from '@google/genai';

async function testModel(model) {
  console.log(`Testing model: ${model}...`);
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: model,
      contents: "Hello, return only the word 'OK'.",
    });
    console.log(`Result for ${model}: SUCCESS -> "${response.text.trim()}"`);
    return true;
  } catch (error) {
    console.error(`Result for ${model}: FAILED ->`, error.message);
    return false;
  }
}

async function run() {
  const models = ['gemini-2.0-flash-lite', 'gemini-3.5-flash'];
  for (const m of models) {
    await testModel(m);
    console.log('---');
  }
}

run();

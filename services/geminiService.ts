import { GoogleGenAI } from "@google/genai";
import { DataSource, GeneratedCode } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateETLCode = async (source: DataSource): Promise<GeneratedCode> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are an expert Data Engineer. 
    Generate a Python script and a SQL Create Table script for an ETL pipeline project.
    
    The Source is: ${source}.
    
    Requirements:
    1. Python Script:
       - Uses 'requests' to fetch data from a public API relevant to ${source} (e.g., CoinGecko for Crypto, OpenWeatherMap for Weather).
       - Cleans the data (simulated).
       - Uses a mock SQL connection (or explains where to put it) to insert data.
       - Includes error handling and a simple scheduling loop (e.g., while True with sleep).
    2. SQL Script:
       - A robust CREATE TABLE statement for the data.
       - Include strict types (TIMESTAMP, DECIMAL, VARCHAR).
       - Include a Primary Key and constraints.
       
    Output Format: JSON with keys "python" and "sql".
    Do not use Markdown formatting in the JSON values, just plain text code.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) return { python: "# Error generating code", sql: "-- Error generating SQL" };
    
    return JSON.parse(text) as GeneratedCode;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      python: "# Failed to generate code. Please check API Key.",
      sql: "-- Failed to generate SQL."
    };
  }
};

export const analyzeData = async (data: any[], source: DataSource): Promise<string> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are a Data Analyst. Analyze this extracted dataset from a ${source} source.
    Data: ${JSON.stringify(data.slice(0, 10))}... (truncated)
    
    Provide a brief, insightful summary of the data trends or anomalies. 
    Keep it under 100 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text || "No analysis available.";
  } catch (error) {
    return "Failed to analyze data.";
  }
};
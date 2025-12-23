
import { GoogleGenAI, Type } from "@google/genai";
import { CodeIssue, IssueSeverity, IssueCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      file: { type: Type.STRING },
      line: { type: Type.INTEGER },
      severity: { 
        type: Type.STRING, 
        enum: Object.values(IssueSeverity) 
      },
      category: { 
        type: Type.STRING, 
        enum: Object.values(IssueCategory) 
      },
      description: { type: Type.STRING },
      suggestion: { type: Type.STRING },
      codeSnippet: { type: Type.STRING }
    },
    required: ["file", "line", "severity", "category", "description", "suggestion", "codeSnippet"]
  }
};

export const analyzeCode = async (fileName: string, content: string): Promise<CodeIssue[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following source code from file "${fileName}" and identify potential issues including bugs, security vulnerabilities, performance bottlenecks, and style inconsistencies. 
      
      Code:
      ${content}`,
      config: {
        systemInstruction: "You are an expert Senior Security Engineer and Code Auditor. Provide precise, actionable feedback in JSON format.",
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA,
      },
    });

    const jsonStr = response.text?.trim() || "[]";
    const issues: CodeIssue[] = JSON.parse(jsonStr).map((issue: any, index: number) => ({
      ...issue,
      id: `${fileName}-${index}`
    }));
    
    return issues;
  } catch (error) {
    console.error('Gemini Analysis Error:', error);
    return [];
  }
};

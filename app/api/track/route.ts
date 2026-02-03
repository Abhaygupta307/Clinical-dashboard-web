// pages/api/track/route.ts

//import type { NextApiRequest, NextApiResponse } from 'next';

import axios, { AxiosError } from 'axios';

const API_KEY = '9cabbe317c484a218c8868dff2dda59f'; // Replace with your Azure OpenAI key
const AZURE_ENDPOINT = 'https://mgh-dev-openai-eus2.openai.azure.com/';
const MODEL = 'ds-dev-gpt-4-32k';
const API_VERSION = '2023-09-15-preview';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json(); // Get the request body

    // Log the message to check the format
    console.log("Messages being sent:", messages);

    // Ensure messages is an array
    if (!Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: 'Messages should be an array' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const response = await axios.post(
      `${AZURE_ENDPOINT}/openai/deployments/${MODEL}/chat/completions?api-version=${API_VERSION}`,
      { messages },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`,
        },
      }
    );

    return new Response(JSON.stringify(response.data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    // Check if the error is an instance of AxiosError
    if (error instanceof AxiosError) {
      // Log the full error response to understand what went wrong
      console.error('Azure API Error Response:', error.response?.data);
      return new Response(
        JSON.stringify({ error: error.response?.data || 'Unknown error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // If the error is not an AxiosError (e.g., network issue, unexpected error)
    console.error('Unexpected Error:', error);
    return new Response(
      JSON.stringify({ error: 'Error communicating with Azure OpenAI API' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}





export async function GET() {
  return console.error({ message: 'GET method not allowed here' }, { status: 405 });
}

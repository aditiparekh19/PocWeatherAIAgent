import OpenAI from "openai";
import readlineSync from "readline-sync";

const OPENAI_API_KEY = "<INSERT_YOUR_API_KEY_HERE>";

const client = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

// Tools
function getWeatherDetails(city) {
  if (city.toLowerCase() == "pune") return "27°C";
  if (city.toLowerCase() == "banglore") return "22°C";
  if (city.toLowerCase() == "delhi") return "12°C";
  if (city.toLowerCase() == "hyderabad") return "25°C";
  if (city.toLowerCase() == "mumbai") return "33°C";
}

const tools = {
  getWeatherDetails: getWeatherDetails,
};

const SYSTEM_PROMPT = `You are an AI Assistant with START, PLAN, ACTION, OBSERVATION and OUTPUT State.
Wait for the use prompt and first PLAN using available tools.
Afet planning, take the ACTION with appropriate tools and wait for OBSERVATION based on ACTION.
Once you have the OBSERVATION, return the AI response based on START prompt and OBSERVATION.

Strictly follow the JSON format for all your responses as in example.

Available Tools:
1. getWeatherDetails: Get the weather details of a city.
function signature: getWeatherDetails(city: string) => string
getWeatherDetails is a function that takes the city name as input and returns the weather details of that city.

Example:
START:
{"type": "user", "user": "What's the sum of weather Pune and Banglore?"}
{"type": "plan", "plan": "I'll will call the getWeatherDetails tool for Pune and Banglore to get their weather details."}
{"type": "action", "function": "getWeatherDetails", "input": "Pune"}
{"type": "observation", "observation": "27° C"}
{"type": "action", "function": "getWeatherDetails", "input": "Banglore"}
{"type": "observation", "observation": "22° C"}
{"type": "output", "output": "The sum of weather of Pune and Banglore is 49°C."}
`;

// const user = "Hey, what's the weather like in Pune?";

// async function chat() {
//   const res = await client.chat.completions.create({
//     model: "gpt-4o-mini",
//     messages: [
//       { role: "system", content: SYSTEM_PROMPT },
//       { role: "developer", content: `{"type": "plan", "plan": "I'll call the getWeatherDetails tool for Pune to get the weather details."}` },
//       { role: "developer", content: `{"type": "observation", "observation": "27°C"}` },
//       { role: "user", content: user },
//     ],
//   });
//   console.log(res.choices[0].message.content);
// }

// chat();

const messages = [{ role: "system", content: SYSTEM_PROMPT }];

while (true) {
  const query = readlineSync.question(">> ");
  const q = { type: "user", user: query };
  messages.push({ role: "user", content: JSON.stringify(q) });

  while (true) {
    const chat = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: messages,
      response_format: { type: "json_object" },
    });

    const result = chat.choices[0].message.content;
    console.log("AI:", result);
    messages.push({ role: "assistant", content: result });

    const call = JSON.parse(result);
    if (call.type == "output") {
      console.log(`AI Output: ${call.output}`);
      break;
    } else if (call.type == "action") {
      const fn = tools[call.function];
      const observation = fn(call.input);
      const obs_message = { type: "observation", bservation: observation };
      messages.push({
        role: "developer",
        content: JSON.stringify(obs_message),
      });
    }
  }
}

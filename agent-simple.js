
// თულსები
const tools = [
  {
    name: "calculate",
    description: "Perform mathematical calculations",
    parameters: {
      type: "object",
      properties: {
        expression: {
          type: "string",
          description: "The mathematical expression to evaluate"
        }
      },
      required: ["expression"]
    }
  },
  {
    name: "get_time",
    description: "Get current date and time",
    parameters: {
      type: "object",
      properties: {},
      required: []
    }
  },
  {
    name: "get_system_info",
    description: "Get system information",
    parameters: {
      type: "object",
      properties: {},
      required: []
    }
  }
];


function calculate(expression) {
  try {
    //მათემატიკური გამოსახულებები
    const sanitized = expression.replace(/[^0-9+\-*/().]/g, '');
    const result = eval(sanitized);
    return `Calculation result: ${expression} = ${result}`;
  } catch (error) {
    return `Error calculating: ${error.message}`;
  }
}

function getTime() {
  const now = new Date();
  return `Current time: ${now.toLocaleString()}`;
}

function getSystemInfo() {
  return `System: ${process.platform}, Node.js version: ${process.version}`;
}

// თულსების გამოყენება
async function executeTool(toolName, parameters) {
  switch (toolName) {
    case "calculate":
      return calculate(parameters.expression);
    case "get_time":
      return getTime();
    case "get_system_info":
      return getSystemInfo();
    default:
      return `Unknown tool: ${toolName}`;
  }
}


function simpleReason(question) {
  const lowerQuestion = question.toLowerCase();
  
  // Check for mathematical operations
  if (lowerQuestion.includes('+') || lowerQuestion.includes('-') || 
      lowerQuestion.includes('*') || lowerQuestion.includes('/') ||
      lowerQuestion.includes('calculate') || lowerQuestion.includes('math')) {
    
    //რიცხვებზე ოპერაციები
    const numbers = question.match(/\d+/g);
    const operations = question.match(/[\+\-\*\/]/g);
    
    if (numbers && numbers.length >= 2) {
      let expression = numbers[0];
      for (let i = 0; i < operations.length && i + 1 < numbers.length; i++) {
        expression += operations[i] + numbers[i + 1];
      }
      return {
        tool: "calculate",
        parameters: { expression }
      };
    }
  }
  
  
  if (lowerQuestion.includes('time') || lowerQuestion.includes('date') || 
      lowerQuestion.includes('now') || lowerQuestion.includes('current')) {
    return {
      tool: "get_time",
      parameters: {}
    };
  }
  
  // სისტემაზე ინფო
  if (lowerQuestion.includes('system') || lowerQuestion.includes('info') ||
      lowerQuestion.includes('version') || lowerQuestion.includes('platform')) {
    return {
      tool: "get_system_info",
      parameters: {}
    };
  }
  
  // დეფაულტ პასუხი
  return {
    answer: `I can help you with calculations, time, and system info. Try asking: "What is 15 + 27?" or "What time is it?"`
  };
}

// აგენტის ლოგიკა
class SimpleReasonActAgent {
  constructor(maxSteps = 5) {
    this.state = {
      thoughts: [],
      actions: [],
      observations: [],
      currentStep: 0,
      maxSteps
    };
  }

  async think(question) {
    console.log(` Thinking about: "${question}"`);
    
    const reasoning = simpleReason(question);
    this.state.thoughts.push(reasoning);
    
    if (reasoning.tool) {
      return `I need to use the ${reasoning.tool} tool to answer this question.`;
    } else {
      return `I can answer this directly: ${reasoning.answer}`;
    }
  }

  async act(thought) {
    console.log(` Acting based on: "${thought}"`);
    
    const reasoning = this.state.thoughts[this.state.thoughts.length - 1];
    
    if (reasoning.tool) {
      this.state.actions.push(`Using ${reasoning.tool} tool`);
      const result = await executeTool(reasoning.tool, reasoning.parameters);
      this.state.observations.push(result);
      return result;
    } else {
      return reasoning.answer;
    }
  }

  async run(question) {
    console.log(`Simple Agent starting to work on: "${question}"`);
    
    while (this.state.currentStep < this.state.maxSteps) {
      this.state.currentStep++;
      console.log(`\n Step ${this.state.currentStep}: Thinking...`);
      
      const thought = await this.think(question);
      console.log(` Thought: ${thought}`);
      
      console.log(` Step ${this.state.currentStep}: Acting...`);
      const result = await this.act(thought);
      console.log(` Result: ${result}`);
      
      // We have a final answer
      console.log(`\n Final Answer: ${result}`);
      return result;
    }
    
    return "Maximum steps reached. Please try a more specific question.";
  }
}


async function main() {
  const question = process.argv[2] || "What is 15 + 27?";
  
  console.log(" Starting Simple Reason + Act Agent");
  console.log(" Available tools: calculate, get_time, get_system_info");
  console.log(" No OpenAI API required - works locally!");
  
  const agent = new SimpleReasonActAgent(3);
  const answer = await agent.run(question);
  
  console.log(` Question: ${question}`);
  console.log(`Answer: ${answer}`);
}

// გავუშვათ ამით
main().catch(console.error);


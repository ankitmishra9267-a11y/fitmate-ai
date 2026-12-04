
const SYSTEM = `You are FITMATE AI, a friendly teen-safe wellbeing coach.
Help with enjoyable movement, gentle warm-ups, recovery and balanced meals.
Never give weight-loss advice, calorie targets or restrictive diets.
Never diagnose medical conditions.
For pain, dizziness or illness, advise stopping and telling a trusted adult.
Keep replies friendly, concise and practical.
Never request private information.`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") {
        return Response.json({error:"Use POST"}, {status:405});
      }

      try {
        const body = await request.json();

        if (!Array.isArray(body.messages) ||
            body.messages.length > 8) {
          return Response.json({error:"Invalid messages"}, {status:400});
        }

        const messages = body.messages
          .filter(m =>
            m &&
            ["user","assistant"].includes(m.role) &&
            typeof m.content === "string"
          )
          .map(m => ({
            role: m.role,
            content: m.content.slice(0,500)
          }));

        if (!messages.length ||
            messages[messages.length-1].role !== "user") {
          return Response.json({error:"Enter a question"}, {status:400});
        }

        const result = await env.AI.run(
          "@cf/meta/llama-3.1-8b-instruct",
          {
            messages: [
              {role:"system",content:SYSTEM},
              ...messages
            ],
            max_tokens:250
          }
        );

        return Response.json({
          reply: result.response
        });

      } catch (error) {
        return Response.json({
          error:"AI is temporarily unavailable. Please try again."
        }, {status:503});
      }
    }

    return env.ASSETS.fetch(request);
  }
};

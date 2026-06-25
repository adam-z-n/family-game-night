import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const AGE_CONTEXT =
  "The players are always a 7-year-old boy and a 10-year-old boy. Keep content age-appropriate, fun, and engaging for both ages.";

function buildPrompt(game, settings) {
  const { topic, players, rounds } = settings;
  const topicLine =
    topic === "mix"
      ? "Use a fun mix of topics."
      : `Focus on the topic: ${topic}.`;
  const base = `${AGE_CONTEXT} ${topicLine} There are ${players} players total and ${rounds} rounds.`;

  switch (game) {
    case "trivia":
      return `${base}
You are a trivia host for a family game night. Generate ${rounds} trivia questions with mixed difficulty (some easy for the 7-year-old, some harder for the 10-year-old).
Format each question as:
**Q[N]: [Question]**
- A) ...  B) ...  C) ...  D) ...
✅ Answer: [letter] — [answer]
🤓 Fun Fact: [one surprising related fact]

After all questions, add a creative bonus question (no right answer, just fun to debate):
🎨 Bonus: [creative open-ended question]`;

    case "makeyourcase":
      return `${base}
You are the host of "Make Your Case" (Tealeaf Games format). Generate one round with:
1. 🏛️ **Judge Prompt**: A funny "What is the best ___?" or "What would you rather have?" scenario.
2. 🃏 **Response Cards**: One card per player (${players} cards total). Each is a weird or funny noun/scenario.
3. 📣 **Argue Phase**: Give each player a short prompt reminding them to argue why their card wins.
4. ⚔️ **Slander/Boost**: Suggest one way players can attack another card and one way to boost their own.
5. 🔄 **Rebut**: Prompt players to defend against attacks.
6. 🔨 **Judge Rules**: Remind the judge to pick a winner and explain why.

Keep it silly and age-appropriate.`;

    case "rankit":
      return `${base}
You are the host of "Rank It!" — a family ranking game. Generate one round:
1. 📋 **Items to Rank**: List exactly 5 random, funny, or surprising items (things, animals, foods, superpowers, etc.).
2. 🎯 **Secret Criteria**: Reveal ONE surprising/funny ranking criterion (e.g., "Which would survive a zombie apocalypse?").
3. 📝 **Secret Rank Phase**: Tell players to secretly write their ranking 1 (best) to 5 (worst).
4. 🗣️ **Defend Phase**: Prompt each player to reveal and defend their #1 pick.
5. 💬 **Discussion Twist**: Add one funny "what if" question about the items.

No objectively correct answer — it's all about the argument!`;

    case "alien":
      return `${base}
You are the host of "Explain It to an Alien." Generate one round:
1. 👽 **The Alien**: Give the alien a funny name and one quirky fact about their home planet.
2. 🌍 **The Thing to Explain**: Pick one ordinary everyday thing (e.g., pizza, escalators, birthdays).
3. 🧠 **What the Alien Already Knows**: 2 funny/wrong things the alien thinks they understand about Earth.
4. ❓ **What Confuses Them Most**: 2 specific confusing questions the alien has about this thing.
5. 🎤 **Player Challenge**: Each player must explain the thing to the alien in 30 seconds. Suggest a funny judging criterion.`;

    case "story":
      return `${base}
You are the host of "One-Sentence Story." Generate one round:
1. 📖 **Opening Sentence**: One weird, funny, or surprising opening sentence to start a collaborative story.
2. 🃏 **Wild Card Element**: One bizarre thing that MUST appear somewhere in the story (e.g., a talking sandwich, a time-traveling grandma, etc.).
3. 🎲 **Story Rules**: Each player adds one sentence in turn. Give 2 funny rules for the round (e.g., "No one can use the word 'the'").
4. 🏁 **Ending Challenge**: The last player must wrap up the story using the wild card element.
5. 🏆 **Vote**: Players vote for funniest moment.`;

    case "inventit":
      return `${base}
You are the host of "Invent It!" — a creative invention game. Generate one round:
1. 😩 **The Problem**: A funny, relatable, or absurd problem to solve (age-appropriate).
2. 🔧 **Constraints**: 1-2 funny constraints for the invention (e.g., "must be powered by burps" or "can only use items found in a kitchen").
3. ⭐ **Bonus Challenge**: An extra feature the invention could have for bonus points.
4. 🎤 **Pitch Phase**: Prompt each player to name their invention and give a 30-second pitch.
5. 🚀 **Mega Challenge**: Combine two problems into one invention challenge for the whole group to solve together.

Keep problems funny and age-appropriate for 7 and 10 year olds.`;

    default:
      throw new Error("Unknown game: " + game);
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { game, settings } = req.body;
  if (!game || !settings) {
    return res.status(400).json({ error: "Missing game or settings" });
  }

  try {
    const prompt = buildPrompt(game, settings);
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    });

    res.json({ content: message.content[0].text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate content" });
  }
}

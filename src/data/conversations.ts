import { Message, Plush } from "./types";
export const initialMessages: Message[] = [
  {
    id: "hello",
    text: "There you are! I saved the coziest spot for you. How has your day been?",
    from: "buddy",
    time: "Just now",
  },
];
export const quickReplies = [
  "I had a long day",
  "Something good happened!",
  "Let’s daydream",
];
export function replyFor(text: string) {
  if (/work|meeting|presentation|job/i.test(text))
    return {
      text: "You’ve put so much heart into your work. I’m proud of you, even on the tricky days. Tell me a little more?",
      topic: "Work",
    };
  if (/love|friend|relationship|feel/i.test(text))
    return {
      text: "That sounds like it means a lot to you. Your feelings have a little home here with me. I’m listening.",
      topic: "Feelings",
    };
  if (/draw|art|dream|creat/i.test(text))
    return {
      text: "What if we made a tiny world out of that idea? I’d like a little window and a place for all your dreams.",
      topic: "Hobbies",
    };
  if (/good|finish|yay|happy/i.test(text))
    return {
      text: "Oh, that’s wonderful! A little happy dance for you. Shall we celebrate with a honey biscuit?",
      topic: "Feelings",
    };
  return {
    text: "Come sit with me for a moment. You don’t have to figure everything out today. I’m right here, and I’d love to hear more.",
    topic: "Daily Life",
  };
}

export function openingMessages(plush: Plush): Message[] {
  return [
    {
      id: "hello",
      from: "buddy",
      text: `Hello, my name is ${plush.name}`,
      time: "",
    },
    {
      id: "today",
      from: "buddy",
      text:
        plush.id === "penguin"
          ? "I want to sleep. Will you keep me company?"
          : "How are you doing today?",
      time: "",
    },
  ];
}
export const buddySayings = [
  "Today is a good day! Take a rest!\nHave you eaten lunch yet?",
  "You’ve done enough for now.\nCome sit with me for a little while.",
  "I’m happy you’re here.\nWhat made you smile today?",
  "A little stretch, a sip of water.\nLet’s take care of you today.",
];

export type Emotion = "idle" | "happy" | "excited" | "shy" | "sleepy" | "tap";
export interface TopicAffinity {
  name: string;
  value: number;
  color: string;
}
export interface Skin {
  id: string;
  name: string;
  level: number;
  topic?: string;
  affinity?: number;
  theme: string;
  image?: string;
}
export interface Plush {
  id: string;
  name: string;
  image: string;
  originalPhoto?: string;
  artStatus?: "pending" | "processing" | "ready" | "failed";
  createdAt?: string;
  description: string;
  personality: string;
  friendshipLevel: number;
  friendshipXP: number;
  streak: number;
  mood: string;
  currentSkin: string;
  outfitId?: "jersey" | "scarf";
  skins: Skin[];
  topicAffinity: TopicAffinity[];
  color: string;
}
export interface Message {
  id: string;
  text: string;
  image?: string;
  imageName?: string;
  sentAt?: string;
  from: "buddy" | "user";
  time: string;
}
export interface Memory {
  title: string;
  text: string;
  date: string;
}
export interface Friend {
  id: string;
  name: string;
  room: string;
  buddyId: string;
  color: string;
  note: string;
}
export interface GuestEntry {
  id: string;
  name: string;
  text: string;
  sticker: string;
}

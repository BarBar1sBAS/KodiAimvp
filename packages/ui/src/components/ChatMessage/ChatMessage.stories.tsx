import type { Meta, StoryObj } from "@storybook/react";
import { ChatMessage } from "./ChatMessage";

const meta: Meta<typeof ChatMessage> = {
  title: "UI/ChatMessage",
  component: ChatMessage,
};
export default meta;
type Story = StoryObj<typeof ChatMessage>;

export const User: Story = {
  args: { role: "user", content: "Почему у меня IndexError?" },
};
export const Assistant: Story = {
  args: {
    role: "assistant",
    content: "Критично: индекс выходит за границы списка. Проверь len(arr).",
  },
};

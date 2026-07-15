import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { ChatList } from "./ChatList";

const meta: Meta<typeof ChatList> = {
  title: "UI/ChatList",
  component: ChatList,
  args: {
    onSelect: fn(),
    activeId: "1",
    chats: [
      { id: "1", title: "IndexError в цикле" },
      { id: "2", title: "JOIN в SQL" },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof ChatList>;

export const Default: Story = {};
export const Empty: Story = { args: { chats: [] } };

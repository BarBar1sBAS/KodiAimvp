import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { AppShell } from "./AppShell";
import { ChatList } from "../ChatList";

const meta: Meta<typeof AppShell> = {
  title: "UI/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  args: {
    planId: "advanced",
    userName: "Аня",
    onNewChat: fn(),
    onPricing: fn(),
    onSignOut: fn(),
    sidebar: (
      <ChatList
        chats={[
          { id: "1", title: "Первый чат" },
          { id: "2", title: "Второй чат" },
        ]}
        activeId="1"
        onSelect={fn()}
      />
    ),
    children: <div style={{ padding: 24 }}>Область чата</div>,
  },
};
export default meta;
type Story = StoryObj<typeof AppShell>;

export const Default: Story = {};

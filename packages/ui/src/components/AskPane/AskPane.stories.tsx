import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { AskPane } from "./AskPane";

const meta: Meta<typeof AskPane> = {
  title: "Workspace/AskPane",
  component: AskPane,
  args: { onSend: fn() },
  decorators: [
    (Story) => (
      <div style={{ height: 360 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof AskPane>;

export const Locked: Story = { args: { unlocked: false, messages: [] } };
export const Empty: Story = { args: { unlocked: true, messages: [] } };
export const WithMessages: Story = {
  args: {
    unlocked: true,
    messages: [
      { id: "1", role: "user", content: "Почему это ошибка?" },
      { id: "2", role: "assistant", content: "Потому что список пустой." },
    ],
  },
};

import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { ChatComposer } from "./ChatComposer";

const meta: Meta<typeof ChatComposer> = {
  title: "UI/ChatComposer",
  component: ChatComposer,
  args: { onSend: fn() },
};
export default meta;
type Story = StoryObj<typeof ChatComposer>;

export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };

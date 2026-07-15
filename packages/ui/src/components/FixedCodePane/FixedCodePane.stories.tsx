import type { Meta, StoryObj } from "@storybook/react";
import { FixedCodePane } from "./FixedCodePane";

const meta: Meta<typeof FixedCodePane> = {
  title: "Workspace/FixedCodePane",
  component: FixedCodePane,
  decorators: [
    (Story) => (
      <div style={{ height: 280 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof FixedCodePane>;

export const Empty: Story = { args: { code: null } };
export const Loading: Story = { args: { code: null, loading: true } };
export const Filled: Story = {
  args: { code: "nums = []\nif nums:\n    print(nums[0])" },
};

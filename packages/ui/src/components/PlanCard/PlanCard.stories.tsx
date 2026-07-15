import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { PLANS } from "@kodiai/shared";
import { PlanCard } from "./PlanCard";

const meta: Meta<typeof PlanCard> = {
  title: "UI/PlanCard",
  component: PlanCard,
  args: { plan: PLANS.advanced, featured: true, onSelect: fn() },
};
export default meta;
type Story = StoryObj<typeof PlanCard>;

export const Featured: Story = {};
export const Current: Story = { args: { current: true } };

import type { Meta, StoryObj } from "@storybook/react";
import { PlanBadge } from "./PlanBadge";

const meta: Meta<typeof PlanBadge> = {
  title: "UI/PlanBadge",
  component: PlanBadge,
};
export default meta;
type Story = StoryObj<typeof PlanBadge>;

export const Trial: Story = { args: { planId: null } };
export const Basic: Story = { args: { planId: "basic" } };
export const Advanced: Story = { args: { planId: "advanced" } };
export const Exclusive: Story = { args: { planId: "exclusive" } };

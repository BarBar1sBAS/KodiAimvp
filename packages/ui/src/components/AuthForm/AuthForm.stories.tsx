import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { AuthForm } from "./AuthForm";

const meta: Meta<typeof AuthForm> = {
  title: "UI/AuthForm",
  component: AuthForm,
  args: {
    mode: "signin",
    onModeChange: fn(),
    onSubmit: fn(),
  },
};
export default meta;
type Story = StoryObj<typeof AuthForm>;

export const SignIn: Story = {};
export const SignUp: Story = { args: { mode: "signup" } };
export const WithError: Story = { args: { error: "Неверный email или пароль" } };

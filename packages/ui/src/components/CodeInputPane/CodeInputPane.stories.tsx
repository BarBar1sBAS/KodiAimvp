import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { useState } from "react";
import { CodeInputPane } from "./CodeInputPane";

function Stateful(args: { loading?: boolean }) {
  const [code, setCode] = useState("nums = []\nprint(nums[0])");
  const [language, setLanguage] = useState("python");
  return (
    <div style={{ height: 360 }}>
      <CodeInputPane
        code={code}
        language={language}
        loading={args.loading}
        onCodeChange={setCode}
        onLanguageChange={setLanguage}
        onAnalyze={fn()}
        onLoadDemo={fn()}
      />
    </div>
  );
}

const meta: Meta<typeof CodeInputPane> = {
  title: "Workspace/CodeInputPane",
  component: CodeInputPane,
  render: (args) => <Stateful loading={args.loading} />,
};
export default meta;
type Story = StoryObj<typeof CodeInputPane>;

export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };

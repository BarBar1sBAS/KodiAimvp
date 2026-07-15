import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { useState } from "react";
import { ReviewWorkspace } from "./ReviewWorkspace";

function Demo() {
  const [code, setCode] = useState("nums = []\nprint(nums[0])");
  const [language, setLanguage] = useState("python");
  return (
    <div style={{ height: "90vh" }}>
      <ReviewWorkspace
        code={code}
        language={language}
        analysis={{
          summary: "Список пустой — программа падает на первом элементе.",
          fixedCode: "nums = []\nif nums:\n    print(nums[0])",
          findings: [
            {
              level: "critical",
              title: "IndexError",
              why: "Нельзя брать элемент из пустого списка.",
            },
          ],
        }}
        fixedCode={"nums = []\nif nums:\n    print(nums[0])"}
        messages={[{ id: "1", role: "user", content: "Почему?" }]}
        onCodeChange={setCode}
        onLanguageChange={setLanguage}
        onAnalyze={fn()}
        onSend={fn()}
      />
    </div>
  );
}

const meta: Meta<typeof ReviewWorkspace> = {
  title: "Workspace/ReviewWorkspace",
  component: ReviewWorkspace,
  parameters: { layout: "fullscreen" },
  render: () => <Demo />,
};
export default meta;
type Story = StoryObj<typeof ReviewWorkspace>;

export const Filled: Story = {};
export const Empty: Story = {
  render: () => (
    <div style={{ height: "90vh" }}>
      <ReviewWorkspace
        code=""
        language="python"
        analysis={null}
        fixedCode={null}
        messages={[]}
        onCodeChange={fn()}
        onLanguageChange={fn()}
        onAnalyze={fn()}
        onSend={fn()}
      />
    </div>
  ),
};

import type { Meta, StoryObj } from "@storybook/react";
import { SummaryPane } from "./SummaryPane";

const meta: Meta<typeof SummaryPane> = {
  title: "Workspace/SummaryPane",
  component: SummaryPane,
  decorators: [
    (Story) => (
      <div style={{ height: 320 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof SummaryPane>;

export const Empty: Story = { args: { analysis: null } };
export const Loading: Story = { args: { analysis: null, loading: true } };
export const Filled: Story = {
  args: {
    analysis: {
      summary: "Программа падает, потому что список пустой, а вы берёте первый элемент.",
      fixedCode: "…",
      findings: [
        {
          level: "critical",
          title: "Пустой список",
          why: "Нельзя брать элемент, если элементов нет.",
        },
        {
          level: "tip",
          title: "Проверка длины",
          why: "Сначала спросите: список не пустой?",
        },
      ],
    },
  },
};

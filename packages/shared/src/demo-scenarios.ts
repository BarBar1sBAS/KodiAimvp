import type { AnalysisResult, FindingLevel } from "./analysis";

export const DEMO_SCENARIO_IDS = ["python", "javascript", "sql", "cpp"] as const;
export type DemoScenarioId = (typeof DEMO_SCENARIO_IDS)[number];

export type DemoChatPair = { q: string; a: string };

export type DemoScenario = {
  id: DemoScenarioId;
  label: string;
  language: DemoScenarioId;
  code: string;
  analysis: AnalysisResult;
  chat: DemoChatPair[];
};

function stripHtml(s: string): string {
  return s
    .replace(/<code>/gi, "")
    .replace(/<\/code>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function finding(
  level: FindingLevel,
  title: string,
  why: string,
): AnalysisResult["findings"][number] {
  return { level, title, why: stripHtml(why) };
}

export const DEMO_SCENARIOS: Record<DemoScenarioId, DemoScenario> = {
  python: {
    id: "python",
    label: "Python",
    language: "python",
    code:
      "def summ(a,b):\n" +
      "    return a+b\n" +
      "\n" +
      "for i in range(100):\n" +
      "    print(summ(i,i+1))",
    analysis: {
      summary: "Кратко: что изменилось в учебном фрагменте по сравнению с исходным кодом.",
      fixedCode:
        "def summ(a: int, b: int) -> int:\n" +
        '    """Возвращает сумму двух целых чисел."""\n' +
        "    return a + b\n" +
        "\n" +
        "def main() -> None:\n" +
        "    for i in range(100):\n" +
        "        print(summ(i, i + 1))\n" +
        "\n" +
        "if __name__ == '__main__':\n" +
        "    main()",
      findings: [
        finding(
          "tip",
          "Добавлены аннотации типов параметров и результата",
          "Аннотации типов делают код проще читать и помогают ловить ошибки ещё до запуска.",
        ),
        finding(
          "style",
          "Пробелы вокруг операторов и после запятых",
          "По правилам PEP 8 единый аккуратный стиль улучшает читаемость кода.",
        ),
        finding(
          "tip",
          "Добавлен докстринг функции",
          "Докстринг объясняет назначение функции — хорошая привычка к самодокументируемому коду.",
        ),
        finding(
          "warning",
          "Логика вынесена в main() с защитой запуска",
          "Цикл и вывод обёрнуты в main() с if __name__ == '__main__' — модуль можно импортировать без побочного запуска.",
        ),
      ],
    },
    chat: [
      {
        q: "Почему важны аннотации типов?",
        a: stripHtml(
          "Аннотации типов (a: int, -> int) подсказывают, какие данные ожидает функция. Редактор и линтер заранее находят несовпадения, а читателю кода понятнее намерение автора.",
        ),
      },
      {
        q: "Что такое if __name__ == '__main__'?",
        a: stripHtml(
          "Этот блок выполняется, только когда файл запускают напрямую. Если же модуль импортируют, код внутри не сработает — удобно переиспользовать функции без побочных эффектов.",
        ),
      },
      {
        q: "Зачем нужен докстринг?",
        a: stripHtml(
          "Докстринг — это краткое описание функции сразу под её объявлением. Он виден в подсказках IDE и в help(), поэтому коллеге не нужно перечитывать тело функции.",
        ),
      },
    ],
  },
  javascript: {
    id: "javascript",
    label: "JS",
    language: "javascript",
    code:
      "var nums = [5, 3, 8, 1]\n" +
      "function srt(a) {\n" +
      "  return a.sort()\n" +
      "}\n" +
      "console.log(srt(nums))",
    analysis: {
      summary: "Кратко: типичная первая лаба — сортировка чисел. Что стоит поправить.",
      fixedCode:
        "const nums = [5, 3, 8, 1];\n" +
        "\n" +
        "function sortAscending(values) {\n" +
        "  return [...values].sort((a, b) => a - b);\n" +
        "}\n" +
        "\n" +
        "console.log(sortAscending(nums));",
      findings: [
        finding(
          "critical",
          "sort() без компаратора сортирует как строки",
          "Вызов a.sort() сравнивает элементы как строки, поэтому числа выстроятся неверно. Нужен компаратор (a, b) => a - b.",
        ),
        finding(
          "warning",
          "sort() мутирует исходный массив",
          "Копия [...values] перед сортировкой бережёт исходные данные от неожиданных изменений.",
        ),
        finding(
          "style",
          "var заменён на const",
          "Для значений, которые не переприсваиваются, const безопаснее и читается понятнее.",
        ),
        finding(
          "tip",
          "Говорящее имя функции",
          "sortAscending вместо srt сразу сообщает, что делает функция.",
        ),
      ],
    },
    chat: [
      {
        q: "Почему sort() ломает порядок чисел?",
        a: stripHtml(
          'По умолчанию sort() приводит элементы к строкам и сравнивает посимвольно: так "10" оказывается раньше "2". Компаратор (a, b) => a - b возвращает числовую разницу и выстраивает значения по возрастанию.',
        ),
      },
      {
        q: "В чём разница const и var?",
        a: stripHtml(
          "var видна во всей функции и допускает переприсваивание, что чаще приводит к ошибкам. const имеет блочную область видимости и запрещает переприсваивание ссылки.",
        ),
      },
      {
        q: "Зачем копировать массив перед сортировкой?",
        a: stripHtml(
          "sort() меняет исходный массив на месте. Копия [...values] оставляет входные данные нетронутыми — это предсказуемее и безопаснее.",
        ),
      },
    ],
  },
  sql: {
    id: "sql",
    label: "SQL",
    language: "sql",
    code:
      "select * from orders\n" +
      "where status = 'paid'\n" +
      "order by created_at",
    analysis: {
      summary: "Кратко: запрос к таблице заказов. Делаем его аккуратнее и предсказуемее.",
      fixedCode:
        "SELECT id, customer_id, amount, created_at\n" +
        "FROM orders\n" +
        "WHERE status = 'paid'\n" +
        "ORDER BY created_at DESC\n" +
        "LIMIT 100;",
      findings: [
        finding(
          "warning",
          "SELECT * заменён на список колонок",
          "Явные колонки уменьшают объём данных и не ломаются при изменении схемы таблицы.",
        ),
        finding(
          "warning",
          "Добавлен LIMIT",
          "Без ограничения запрос может вернуть миллионы строк и нагрузить и базу, и приложение.",
        ),
        finding(
          "style",
          "Ключевые слова в верхнем регистре",
          "SELECT, FROM, WHERE заглавными — общепринятый читаемый стиль SQL.",
        ),
        finding(
          "tip",
          "Уточнено направление сортировки",
          "Явное DESC убирает неоднозначность: свежие заказы окажутся сверху.",
        ),
      ],
    },
    chat: [
      {
        q: "Чем плох SELECT *?",
        a: stripHtml(
          "SELECT * тянет все колонки, включая ненужные и тяжёлые. Запрос становится медленнее и ломается, если в таблицу добавят или переименуют поля. Лучше перечислять только нужные колонки.",
        ),
      },
      {
        q: "Зачем нужен LIMIT?",
        a: stripHtml(
          "LIMIT ограничивает число строк в ответе. Это защищает от случайной выборки на миллионы записей и ускоряет ответ при отладке и постраничном выводе.",
        ),
      },
      {
        q: "Почему стоит писать ключевые слова заглавными?",
        a: stripHtml(
          "Регистр не влияет на выполнение, но SELECT ... FROM ... WHERE заглавными визуально отделяет команды от имён таблиц и колонок — запрос читается быстрее.",
        ),
      },
    ],
  },
  cpp: {
    id: "cpp",
    label: "C++",
    language: "cpp",
    code:
      "#include <iostream>\n" +
      "using namespace std;\n" +
      "int main(){\n" +
      "  int n; cin>>n;\n" +
      "  int sum=0;\n" +
      "  for(int i=1;i<=n;i++) sum+=i;\n" +
      "  cout<<sum;\n" +
      "}",
    analysis: {
      summary: "Кратко: сумма чисел от 1 до n. Убираем риск переполнения и ускоряем решение.",
      fixedCode:
        "#include <iostream>\n" +
        "\n" +
        "int main() {\n" +
        "    long long n = 0;\n" +
        "    std::cin >> n;\n" +
        "\n" +
        "    long long sum = n * (n + 1) / 2;\n" +
        "    std::cout << sum << '\\n';\n" +
        "    return 0;\n" +
        "}",
      findings: [
        finding(
          "critical",
          "Возможное переполнение int",
          "При больших n сумма не помещается в int. Тип long long расширяет допустимый диапазон.",
        ),
        finding(
          "tip",
          "Цикл заменён формулой",
          "Сумма от 1 до n равна n * (n + 1) / 2 — это O(1) вместо O(n), что важно в олимпиадных ограничениях по времени.",
        ),
        finding(
          "warning",
          "Убран using namespace std",
          "Глобальный using namespace std часто вызывает конфликты имён; явный std:: надёжнее.",
        ),
        finding(
          "style",
          "Перевод строки и return 0",
          "Завершающий '\\n' и явный return 0 делают вывод и завершение программы аккуратными.",
        ),
      ],
    },
    chat: [
      {
        q: "Когда возникает переполнение int?",
        a: stripHtml(
          "int обычно вмещает числа примерно до 2,1 млрд. Сумма 1..n при больших n легко превышает этот предел, и результат становится некорректным. long long даёт куда больший диапазон.",
        ),
      },
      {
        q: "Почему формула лучше цикла?",
        a: stripHtml(
          "Цикл складывает числа за O(n) шагов, а формула n * (n + 1) / 2 даёт ответ за одно действие — O(1). На больших входных данных это решает, уложитесь ли вы в лимит времени.",
        ),
      },
      {
        q: "Чем плох using namespace std?",
        a: stripHtml(
          "Он вносит все имена из std в глобальную область и может конфликтовать с вашими именами. Явная запись std::cin, std::cout понятнее и безопаснее.",
        ),
      },
    ],
  },
};

export const DEMO_SCENARIO_LIST = DEMO_SCENARIO_IDS.map((id) => DEMO_SCENARIOS[id]);

export function getDemoScenario(language?: string | null): DemoScenario {
  const key = (language ?? "python").toLowerCase();
  if (key === "python" || key === "javascript" || key === "sql" || key === "cpp") {
    return DEMO_SCENARIOS[key];
  }
  return DEMO_SCENARIOS.python;
}

export function matchDemoScenario(code: string, language?: string | null): DemoScenario {
  const normalized = code.trim();
  for (const id of DEMO_SCENARIO_IDS) {
    if (DEMO_SCENARIOS[id].code.trim() === normalized) {
      return DEMO_SCENARIOS[id];
    }
  }
  return getDemoScenario(language);
}

export function resolveDemoAnswer(scenario: DemoScenario, question: string): string {
  const q = question.trim().toLowerCase();
  const exact = scenario.chat.find((c) => c.q.trim().toLowerCase() === q);
  if (exact) return exact.a;
  const partial = scenario.chat.find(
    (c) => q.includes(c.q.trim().toLowerCase().slice(0, 12)) || c.q.toLowerCase().includes(q.slice(0, 12)),
  );
  if (partial) return partial.a;
  return "Спроси один из готовых вопросов по кнопкам выше — там короткие объяснения простым языком, как на демо лендинга.";
}

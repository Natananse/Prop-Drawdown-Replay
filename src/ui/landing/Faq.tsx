import { Plus } from "lucide-react";
import styles from "./Faq.module.scss";

const questions = [
  {
    question: "What should my CSV contain?",
    answer:
      "Include a date, time, and balance for each entry. The date and time can share a column or use two separate columns. If a heading is unclear, you can match the columns yourself.",
  },
  {
    question: "Which loss limit rules can I replay?",
    answer:
      "Choose a fixed limit, a limit that rises with each new balance high, or a limit that rises after a new daily closing high.",
  },
  {
    question: "What counts as a breach?",
    answer:
      "The first recorded balance at or below the loss limit counts as a breach. The replay shows the time and the balance at that point.",
  },
  {
    question: "Does my account history leave my device?",
    answer:
      "Your browser reads the file and calculates the replay on your device. You can export the numbers as a CSV or save the chart as a PNG.",
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className={styles.faq}
      data-reveal
    >
      <h2 id="faq-title">Frequently asked questions</h2>
      <div className={styles.items}>
        {questions.map(({ question, answer }) => (
          <details key={question} className={styles.item} name="replay-faq">
            <summary>
              {question}
              <Plus aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

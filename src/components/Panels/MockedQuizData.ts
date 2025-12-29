import { QuizData } from "../../types/types";

// mockQuizData.ts
export const mockQuizData: QuizData = {
  filename: "AI_Fundamentals.pdf",
  mcqs: [
    {
      question: "Which of the following is a supervised learning algorithm?",
      options: {
        A: "K-Means Clustering",
        B: "Linear Regression",
        C: "Apriori Algorithm",
        D: "Principal Component Analysis",
      },
      answer: "B",
      justification: "Linear Regression is a supervised learning algorithm, while the others are unsupervised or association rule-based algorithms.",
    },
    {
      question: "In Natural Language Processing, what does 'stemming' refer to?",
      options: {
        A: "Splitting text into sentences",
        B: "Removing stop words",
        C: "Reducing words to their root form",
        D: "Tagging parts of speech",
      },
      answer: "C",
      justification: "Stemming is the process of reducing words to their base or root form, e.g., 'running' → 'run'.",
    },
    {
      question: "Which metric is commonly used to evaluate classification models?",
      options: {
        A: "Mean Squared Error",
        B: "Accuracy",
        C: "Silhouette Score",
        D: "Lift Ratio",
      },
      answer: "B",
      justification: "Accuracy is one of the most common metrics for classification tasks, representing the percentage of correct predictions.",
    },
  ],
};

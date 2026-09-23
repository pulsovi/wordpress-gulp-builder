/** Answers consumed one prompt at a time (PROMPT_ANSWERS, newline-separated). */
const answers = (process.env.PROMPT_ANSWERS ?? '').split('\n');
let index = 0;

export default function promptSync () {
  return function prompt (_message) {
    if (index >= answers.length) return null;
    const value = answers[index];
    index += 1;
    return value;
  };
}

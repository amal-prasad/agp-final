/** Turns "plain **strong** plain" from the copy file into text with the strong words marked up. */
export const say = (text: string) => text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

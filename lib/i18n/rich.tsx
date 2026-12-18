import { Fragment, type ReactNode } from "react";

/**
 * Like fmt(), but placeholders can be elements:
 * fmtRich("Published on {date}", { date: <time …/> }). The sentence order
 * stays the translator's, whatever the language puts first.
 */
export function fmtRich(template: string, values: Record<string, ReactNode>): ReactNode[] {
  return template.split(/(\{\w+\})/g).map((part, index) => {
    const key = part.match(/^\{(\w+)\}$/)?.[1];
    return key && key in values ? <Fragment key={index}>{values[key]}</Fragment> : part;
  });
}

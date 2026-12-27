/** One thing a state needs done: press something, found by a selector and, if that isn't enough, its words. Or pick from a menu. */
export type Step = { press: string; saying?: string; /** Only on a screen narrower than this */ under?: number } | { pick: string; value: string };

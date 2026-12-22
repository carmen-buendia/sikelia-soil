export type Widen<T, Preserve extends PropertyKey = never> = T extends string
  ? string
  : T extends readonly (infer Item)[]
    ? readonly Widen<Item, Preserve>[]
    : T extends object
      ? {
          [Key in keyof T]: Key extends Preserve
            ? T[Key]
            : Widen<T[Key], Preserve>;
        }
      : T;

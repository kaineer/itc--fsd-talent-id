const isNullOrUndefined = (value: unknown): value is null | undefined => {
  return value === null || typeof value === "undefined";
};

const isEmpty = (value: unknown): value is null | "" | undefined => {
  return value === "" || isNullOrUndefined(value);
};

// NOTE:
//
//   Number() => 0
//   String() => ''
//
export const castTo =
  <T>(typeCtor: (v?: unknown) => T, defaultValue?: T) =>
  (value?: unknown): T => {
    if (isEmpty(value)) {
      if (typeof defaultValue === "undefined") {
        return typeCtor();
      }

      return defaultValue;
    }
    return typeCtor(value);
  };

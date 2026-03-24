export interface ResponseModel<T> {
  status: number;
  message: string;
  data: T;
}

export const getQueryParam = (name: string): string | null => {
  const { location } = window;
  return new URLSearchParams(location.search).get(name);
};

export const extractData = <T>(response: ResponseModel<T>) => response.data;

export const makePath = (
  basePath: string,
  options: Record<string, string | number> = {},
): string => {
  let result = basePath;

  for (const key in options) {
    if (key in options) {
      result = result.replace(":" + key, String(options[key]));
    }
  }

  return result;
};

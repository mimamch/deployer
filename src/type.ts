export type Application = {
  name: string;
  path: string;
  cmd: string[];
  notify: {
    email: string[];
  };
};

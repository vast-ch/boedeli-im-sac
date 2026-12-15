const ENV = {
  modulePrefix: 'boedeli-im-sac',
  environment: import.meta.env.DEV ? 'development' : 'production',
  rootURL: import.meta.env.BASE_URL,
  locationType: 'history',
  EmberENV: {},
  APP: {} as Record<string, unknown>,
};

export default ENV;

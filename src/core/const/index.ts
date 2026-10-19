export const Constant = {
  saltRounds: 10,
  JWT: {
    secret: 'target_secret',
    expireIn: 60 * 60 * 24 * 30,
  },
  ads: {
    requestCount: 10,
    isEnable: true,
    isAdsReqEnable: true,
  },
  googleClientId:
    '552343521160-b3fcde5tjqossm80b6qa6oat1e9bfqaa.apps.googleusercontent.com',
  // PROD
  // mongodbURL:
  //   'mongodb+srv://pasanmalinda10:pasanmalinda10@cluster0.qxirnkc.mongodb.net/money-mate?retryWrites=true&w=majority&appName=Cluster0',
  // DEV
  mongodbURL:
    'mongodb+srv://pasanmalinda10:pasanmalinda10@cluster0.qxirnkc.mongodb.net/money-mate-dev?retryWrites=true&w=majority&appName=Cluster0',
};

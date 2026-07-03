require('reflect-metadata');

const { createApp } = require('../dist/create-app');

/** @type {import('express').Express | undefined} */
let cachedServer;

module.exports = async (req, res) => {
  if (!cachedServer) {
    const app = await createApp();
    cachedServer = app.getHttpAdapter().getInstance();
  }

  return cachedServer(req, res);
};

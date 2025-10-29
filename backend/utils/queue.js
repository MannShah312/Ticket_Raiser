const { Queue } = require("bullmq");

const connection = {
  host: "127.0.0.1",
  port: 6379,
};

const escalationQueue = new Queue("escalationQueue", { connection });

module.exports = { escalationQueue };
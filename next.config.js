/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  images: {
    domains: []
  },
  env: {
    INDEV: process.env.NODE_ENV
  }
};

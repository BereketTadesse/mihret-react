// Startup file for the hosting panel's "Setup Node.js App" (Phusion Passenger).
// Passenger starts this file; it switches to the app folder so .env and uploads/
// are found, then starts the compiled NestJS server.
process.chdir(__dirname);
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
require('./dist/main.js');

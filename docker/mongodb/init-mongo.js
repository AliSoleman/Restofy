// MongoDB initialization script for Restofy
// This script runs when the MongoDB container starts for the first time

// Get environment variables or use defaults
const dbName = process.env.MONGO_INITDB_DATABASE || 'restofy';
const rootUsername = process.env.MONGO_INITDB_ROOT_USERNAME || 'admin';
const rootPassword = process.env.MONGO_INITDB_ROOT_PASSWORD || 'changeme123';

// Switch to the application database
db = db.getSiblingDB(dbName);

// Create collections with initial indexes for better performance
print('Creating collections and indexes...');

// Users collection with indexes
db.createCollection('users');
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "createdAt": 1 });

// Restaurants collection with indexes
db.createCollection('restaurants');
db.restaurants.createIndex({ "name": 1 });
db.restaurants.createIndex({ "owner": 1 });
db.restaurants.createIndex({ "location": "2dsphere" }); // For geospatial queries
db.restaurants.createIndex({ "createdAt": 1 });

// Comments/Reviews collection with indexes
db.createCollection('comments');
db.comments.createIndex({ "restaurant": 1 });
db.comments.createIndex({ "user": 1 });
db.comments.createIndex({ "createdAt": 1 });

// Sessions collection for NextAuth (if using database sessions)
db.createCollection('sessions');
db.sessions.createIndex({ "expires": 1 }, { expireAfterSeconds: 0 });
db.sessions.createIndex({ "sessionToken": 1 }, { unique: true });

// Accounts collection for NextAuth
db.createCollection('accounts');
db.accounts.createIndex({ "userId": 1 });
db.accounts.createIndex({ "provider": 1, "providerAccountId": 1 }, { unique: true });

// Verification tokens for NextAuth
db.createCollection('verificationtokens');
db.verificationtokens.createIndex({ "token": 1 }, { unique: true });
db.verificationtokens.createIndex({ "expires": 1 }, { expireAfterSeconds: 0 });

print('Database initialization completed successfully!');
print('Database: ' + dbName);
print('Collections created with appropriate indexes.'); 
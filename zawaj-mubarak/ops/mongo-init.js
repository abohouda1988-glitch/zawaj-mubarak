const appDb = db.getSiblingDB('zawaj_mubarak');
appDb.createUser({
  user: process.env.MONGO_APP_USER,
  pwd: process.env.MONGO_APP_PASSWORD,
  roles: [{ role: 'readWrite', db: 'zawaj_mubarak' }]
});

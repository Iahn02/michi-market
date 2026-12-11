// Los tests usan su propia base y llave, sin depender del archivo .env
process.env.NODE_ENV = 'test'
process.env.PGDATABASE = 'michimarket_test'
process.env.JWT_SECRET = 'llave-solo-para-tests'

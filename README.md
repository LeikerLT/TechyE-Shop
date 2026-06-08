This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Install MySQL/MariaDB and create a user, then create the database by running the SQL script in /sql .

Set your keys in ".env.local", as well as the database info, then run the development server:

Your .env.local file should look like this:
```
AUTH_SECRET=<Generate key with openssl rand -base64 32>
STRIPE_SECRET_KEY=sk_test_something
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_something

MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=<db user>
MYSQL_PASSWORD=<db password>
MYSQL_DATABASE=cripstore

```

To insert all the data if you're coming from the old SQLite versions, use the script inside /scripts . The command is there.

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.


### Example Credit Card:
```
Number: 4242 4242 4242 4242
CVV: 123
```

